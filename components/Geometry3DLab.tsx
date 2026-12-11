import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SOLIDS_META } from '../data/curriculum';
import { SolidType } from '../types';
import {
  ArrowLeft,
  Box,
  ChevronDown,
  ChevronUp,
  Eye,
  Grid,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Tag,
} from 'lucide-react';

interface Geometry3DLabProps {
  initialSolid?: SolidType;
  onBack?: () => void;
  onSolidExplored?: (solid: SolidType) => void;
}

type ViewPreset = 'isometric' | 'front' | 'top' | 'side';

interface DimLabelOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

const SOLID_LIST: SolidType[] = [
  'kubus',
  'balok',
  'prisma',
  'limas',
  'tabung',
  'kerucut',
  'bola',
];

const _projVec = new THREE.Vector3();

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 37, 71, 0.28)');
  grad.addColorStop(0.55, 'rgba(15, 37, 71, 0.1)');
  grad.addColorStop(1, 'rgba(15, 37, 71, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolygonTriangleGeometry(pts: [number, number][]): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  shape.lineTo(pts[1][0], pts[1][1]);
  shape.lineTo(pts[2][0], pts[2][1]);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

export const Geometry3DLab: React.FC<Geometry3DLabProps> = ({
  initialSolid = 'kubus',
  onBack,
  onSolidExplored,
}) => {
  const [selectedSolid, setSelectedSolid] = useState<SolidType>(initialSolid);
  const [dimS, setDimS] = useState<number>(3.0);
  const [dimP, setDimP] = useState<number>(4.2);
  const [dimL, setDimL] = useState<number>(2.1);
  const [dimT, setDimT] = useState<number>(2.8);
  const [dimR, setDimR] = useState<number>(1.5);

  const [netProgress, setNetProgress] = useState<number>(0); // 0 to 1
  const [isAnimatingNet, setIsAnimatingNet] = useState<boolean>(false);
  const [netAnimationDirection, setNetAnimationDirection] = useState<1 | -1>(1);
  const [showEdges, setShowEdges] = useState<boolean>(true);
  const [showVertices, setShowVertices] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [transparentMode, setTransparentMode] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'net' | 'size' | 'view'>('net');
  const [viewPreset, setViewPreset] = useState<ViewPreset>('isometric');
  const [webglError, setWebglError] = useState<string | null>(null);
  const [labelPositions, setLabelPositions] = useState<DimLabelOverlay[]>([]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneStateRef = useRef<{
    selectedSolid: SolidType;
    dimS: number;
    dimP: number;
    dimL: number;
    dimT: number;
    dimR: number;
    netProgress: number;
    showEdges: boolean;
    showVertices: boolean;
    showLabels: boolean;
    transparentMode: boolean;
    targetCameraPos: THREE.Vector3 | null;
    rebuildModel: () => void;
    updateNetFold: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    onSolidExplored?.(selectedSolid);
  }, [selectedSolid, onSolidExplored]);

  // Reset sensible display dimensions when changing solid
  const handleSelectSolid = (solid: SolidType) => {
    setSelectedSolid(solid);
    setNetProgress(0);
    setIsAnimatingNet(false);
    setViewPreset('isometric');
  };

  // Real-world cm values mapped smoothly from scene scale
  const mathReadout = useMemo(() => {
    const scaleFactor = 2.5; // 1 scene unit ~ 2.5 cm for readable SMA numbers
    const s = Math.round(dimS * scaleFactor);
    const p = Math.round(dimP * scaleFactor);
    const l = Math.round(dimL * scaleFactor);
    const t = Math.round(dimT * scaleFactor);
    const r = Math.round(dimR * scaleFactor);
    const pi = 3.14;

    switch (selectedSolid) {
      case 'kubus':
        return {
          dimsText: `s = ${s} cm`,
          volume: `${(s * s * s).toLocaleString('id-ID')} cm³`,
          surface: `${(6 * s * s).toLocaleString('id-ID')} cm²`,
        };
      case 'balok':
        return {
          dimsText: `p = ${p} · l = ${l} · t = ${t} cm`,
          volume: `${(p * l * t).toLocaleString('id-ID')} cm³`,
          surface: `${(2 * (p * l + p * t + l * t)).toLocaleString('id-ID')} cm²`,
        };
      case 'prisma': {
        const alas = (Math.sqrt(3) / 4) * s * s;
        return {
          dimsText: `s_alas = ${s} cm · t = ${t} cm`,
          volume: `${(alas * t).toFixed(1).replace('.', ',')} cm³`,
          surface: `${(2 * alas + 3 * s * t).toFixed(1).replace('.', ',')} cm²`,
        };
      }
      case 'limas': {
        const halfS = s / 2;
        const slant = Math.sqrt(t * t + halfS * halfS);
        return {
          dimsText: `s_alas = ${s} cm · t = ${t} cm`,
          volume: `${((s * s * t) / 3).toFixed(1).replace('.', ',')} cm³`,
          surface: `${(s * s + 2 * s * slant).toFixed(1).replace('.', ',')} cm²`,
        };
      }
      case 'tabung':
        return {
          dimsText: `r = ${r} cm (d = ${2 * r} cm) · t = ${t} cm`,
          volume: `${(pi * r * r * t).toFixed(1).replace('.', ',')} cm³`,
          surface: `${(2 * pi * r * (r + t)).toFixed(1).replace('.', ',')} cm²`,
        };
      case 'kerucut': {
        const g = Math.sqrt(r * r + t * t);
        return {
          dimsText: `r = ${r} cm · t = ${t} cm · s = ${g.toFixed(1)} cm`,
          volume: `${((pi * r * r * t) / 3).toFixed(1).replace('.', ',')} cm³`,
          surface: `${(pi * r * (r + g)).toFixed(1).replace('.', ',')} cm²`,
        };
      }
      case 'bola':
        return {
          dimsText: `r = ${r} cm (d = ${2 * r} cm)`,
          volume: `${((4 / 3) * pi * r * r * r).toFixed(1).replace('.', ',')} cm³`,
          surface: `${(4 * pi * r * r).toFixed(1).replace('.', ',')} cm²`,
        };
    }
  }, [selectedSolid, dimS, dimP, dimL, dimT, dimR]);

  // Animate net folding smoothly when Play is active
  useEffect(() => {
    if (!isAnimatingNet) return;
    let raf = 0;
    const direction = netAnimationDirection;
    let current = netProgress;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      current += direction * dt * 0.45;
      if (current >= 1) {
        current = 1;
        setNetProgress(1);
        setIsAnimatingNet(false);
        return;
      }
      if (current <= 0) {
        current = 0;
        setNetProgress(0);
        setIsAnimatingNet(false);
        return;
      }
      setNetProgress(current);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isAnimatingNet, netAnimationDirection]);

  // Initialize Three.js Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglError('Peramban tidak mendukung WebGL untuk tampilan 3D.');
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Gagal menginisialisasi renderer 3D WebGL.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Konteks WebGL terhenti sementara.');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f7fb);
    scene.fog = new THREE.FogExp2(0xf4f7fb, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(5.4, 4.4, 6.0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controls.target.set(0, 1.0, 0);

    // 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xcbd5e1, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-6, 4, -6);
    scene.add(rimLight);

    // Subtle blueprint grid & contact shadow
    const gridHelper = new THREE.GridHelper(16, 16, 0x94a3b8, 0xe2e8f0);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 6.5),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // Reusable materials
    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.4,
      side: THREE.DoubleSide,
    });
    const secondaryMat = new THREE.MeshPhysicalMaterial({
      color: 0x7c3aed,
      roughness: 0.34,
      metalness: 0.1,
      clearcoat: 0.3,
      side: THREE.DoubleSide,
    });
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f2547,
      roughness: 0.42,
      metalness: 0.14,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x0f2547,
      transparent: true,
      opacity: 0.9,
    });
    const vertexMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.25,
      metalness: 0.2,
    });
    const vertexGeo = new THREE.SphereGeometry(0.075, 14, 14);

    // Dynamic articulated references
    let foldRefs: {
      type: SolidType;
      pivots: Record<string, THREE.Object3D>;
      customUpdate?: (progress: number) => void;
      labelAnchors: { id: string; text: string; pos: THREE.Vector3 }[];
    } | null = null;

    const clearGroup = (grp: THREE.Object3D) => {
      while (grp.children.length > 0) {
        const child = grp.children[0];
        grp.remove(child);
        child.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
            if (obj.geometry !== vertexGeo) obj.geometry.dispose();
          }
        });
      }
    };

    const addFaceWithEdges = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number],
      rot: [number, number, number],
      edgeLinesList: THREE.LineSegments[]
    ) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 15), edgeMat);
      mesh.add(edges);
      edgeLinesList.push(edges);
      parent.add(mesh);
      return mesh;
    };

    let edgeLines: THREE.LineSegments[] = [];
    let vertexMeshes: THREE.Mesh[] = [];

    const addVertexMarker = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const v = new THREE.Mesh(vertexGeo, vertexMat);
      v.position.set(x, y, z);
      parent.add(v);
      vertexMeshes.push(v);
    };

    const rebuildModel = () => {
      const st = sceneStateRef.current;
      if (!st) return;

      clearGroup(modelGroup);
      edgeLines = [];
      vertexMeshes = [];

      const scaleFactor = 2.5;
      const opacity = st.transparentMode ? 0.48 : 1;
      [primaryMat, secondaryMat, baseMat].forEach((m) => {
        m.transparent = st.transparentMode;
        m.opacity = opacity;
        m.needsUpdate = true;
      });

      const solid = st.selectedSolid;
      const s = st.dimS;
      const p = st.dimP;
      const l = st.dimL;
      const t = st.dimT;
      const r = st.dimR;

      const sCm = Math.round(s * scaleFactor);
      const pCm = Math.round(p * scaleFactor);
      const lCm = Math.round(l * scaleFactor);
      const tCm = Math.round(t * scaleFactor);
      const rCm = Math.round(r * scaleFactor);

      if (solid === 'kubus' || solid === 'balok') {
        const W = solid === 'kubus' ? s : p;
        const D = solid === 'kubus' ? s : l;
        const H = solid === 'kubus' ? s : t;
        const hW = W / 2;
        const hD = D / 2;

        // Base face at y = 0 (lying on XZ plane)
        addFaceWithEdges(
          modelGroup,
          new THREE.PlaneGeometry(W, D),
          baseMat,
          [0, 0.01, 0],
          [-Math.PI / 2, 0, 0],
          edgeLines
        );
        [
          [-hW, 0, -hD],
          [hW, 0, -hD],
          [hW, 0, hD],
          [-hW, 0, hD],
        ].forEach(([vx, vy, vz]) => addVertexMarker(modelGroup, vx, vy, vz));

        // Front pivot (+Z)
        const frontPivot = new THREE.Group();
        frontPivot.position.set(0, 0.01, hD);
        addFaceWithEdges(frontPivot, new THREE.PlaneGeometry(W, H), primaryMat, [0, H / 2, 0], [0, 0, 0], edgeLines);
        addVertexMarker(frontPivot, -hW, H, 0);
        addVertexMarker(frontPivot, hW, H, 0);
        modelGroup.add(frontPivot);

        // Back pivot (-Z)
        const backPivot = new THREE.Group();
        backPivot.position.set(0, 0.01, -hD);
        addFaceWithEdges(backPivot, new THREE.PlaneGeometry(W, H), primaryMat, [0, H / 2, 0], [0, 0, 0], edgeLines);
        addVertexMarker(backPivot, -hW, H, 0);
        addVertexMarker(backPivot, hW, H, 0);
        modelGroup.add(backPivot);

        // Top pivot attached to top edge of Back wall
        const topPivot = new THREE.Group();
        topPivot.position.set(0, H, 0);
        addFaceWithEdges(
          topPivot,
          new THREE.PlaneGeometry(W, D),
          secondaryMat,
          [0, 0, hD],
          [-Math.PI / 2, 0, 0],
          edgeLines
        );
        backPivot.add(topPivot);

        // Left pivot (-X)
        const leftPivot = new THREE.Group();
        leftPivot.position.set(-hW, 0.01, 0);
        addFaceWithEdges(
          leftPivot,
          new THREE.PlaneGeometry(D, H),
          secondaryMat,
          [0, H / 2, 0],
          [0, Math.PI / 2, 0],
          edgeLines
        );
        modelGroup.add(leftPivot);

        // Right pivot (+X)
        const rightPivot = new THREE.Group();
        rightPivot.position.set(hW, 0.01, 0);
        addFaceWithEdges(
          rightPivot,
          new THREE.PlaneGeometry(D, H),
          secondaryMat,
          [0, H / 2, 0],
          [0, Math.PI / 2, 0],
          edgeLines
        );
        modelGroup.add(rightPivot);

        foldRefs = {
          type: solid,
          pivots: { frontPivot, backPivot, topPivot, leftPivot, rightPivot },
          labelAnchors:
            solid === 'kubus'
              ? [
                  { id: 's1', text: `s = ${sCm} cm`, pos: new THREE.Vector3(0, -0.15, hD + 0.25) },
                  { id: 's2', text: `s = ${sCm} cm`, pos: new THREE.Vector3(hW + 0.3, H / 2, hD) },
                  { id: 's3', text: `s = ${sCm} cm`, pos: new THREE.Vector3(hW + 0.25, -0.15, 0) },
                ]
              : [
                  { id: 'p', text: `p = ${pCm} cm`, pos: new THREE.Vector3(0, -0.15, hD + 0.28) },
                  { id: 'l', text: `l = ${lCm} cm`, pos: new THREE.Vector3(hW + 0.35, -0.15, 0) },
                  { id: 't', text: `t = ${tCm} cm`, pos: new THREE.Vector3(-hW - 0.35, H / 2, hD) },
                ],
        };
      } else if (solid === 'prisma') {
        const triH = (Math.sqrt(3) / 2) * s;
        const zCenter = triH / 3;
        const verts2D: [number, number][] = [
          [-s / 2, -zCenter],
          [s / 2, -zCenter],
          [0, triH - zCenter],
        ];
        // Base triangle on XZ
        const baseGeo = createPolygonTriangleGeometry([
          [-s / 2, zCenter],
          [s / 2, zCenter],
          [0, -(triH - zCenter)],
        ]);
        addFaceWithEdges(modelGroup, baseGeo, baseMat, [0, 0.01, 0], [-Math.PI / 2, 0, 0], edgeLines);
        verts2D.forEach(([vx, vz]) => addVertexMarker(modelGroup, vx, 0.01, vz));

        // Front wall hinges on the base edge at z = -zCenter.
        const frontPivot = new THREE.Group();
        frontPivot.position.set(0, 0.01, -zCenter);
        addFaceWithEdges(frontPivot, new THREE.PlaneGeometry(s, t), primaryMat, [0, t / 2, 0], [0, 0, 0], edgeLines);
        addVertexMarker(frontPivot, -s / 2, t, 0);
        addVertexMarker(frontPivot, s / 2, t, 0);
        modelGroup.add(frontPivot);

        // Top triangle hinged on Front wall top
        const topPivot = new THREE.Group();
        topPivot.position.set(0, t, 0);
        const topGeo = createPolygonTriangleGeometry([
          [-s / 2, 0],
          [s / 2, 0],
          [0, -triH],
        ]);
        addFaceWithEdges(topPivot, topGeo, secondaryMat, [0, 0, 0], [-Math.PI / 2, 0, 0], edgeLines);
        addVertexMarker(topPivot, 0, 0, triH);
        frontPivot.add(topPivot);

        // Left sloped wall pivot
        const leftPivot = new THREE.Group();
        leftPivot.position.set(-s / 4, 0.01, (triH - 2 * zCenter) / 2);
        leftPivot.rotation.y = -Math.PI / 3;
        const leftInner = new THREE.Group();
        addFaceWithEdges(leftInner, new THREE.PlaneGeometry(s, t), primaryMat, [0, t / 2, 0], [0, 0, 0], edgeLines);
        leftPivot.add(leftInner);
        modelGroup.add(leftPivot);

        // Right sloped wall pivot
        const rightPivot = new THREE.Group();
        rightPivot.position.set(s / 4, 0.01, (triH - 2 * zCenter) / 2);
        rightPivot.rotation.y = Math.PI / 3;
        const rightInner = new THREE.Group();
        addFaceWithEdges(rightInner, new THREE.PlaneGeometry(s, t), primaryMat, [0, t / 2, 0], [0, 0, 0], edgeLines);
        rightPivot.add(rightInner);
        modelGroup.add(rightPivot);

        foldRefs = {
          type: 'prisma',
          pivots: { frontPivot, topPivot, leftInner, rightInner },
          labelAnchors: [
            { id: 's', text: `s_alas = ${sCm} cm`, pos: new THREE.Vector3(0, -0.15, -zCenter - 0.35) },
            { id: 't', text: `t = ${tCm} cm`, pos: new THREE.Vector3(s / 2 + 0.35, t / 2, zCenter) },
          ],
        };
      } else if (solid === 'limas') {
        const hs = s / 2;
        const slantH = Math.sqrt(t * t + hs * hs);
        const foldAngle = Math.atan2(hs, t); // tilt inward from vertical (or PI/2 - atan2(t, hs))

        addFaceWithEdges(modelGroup, new THREE.PlaneGeometry(s, s), baseMat, [0, 0.01, 0], [-Math.PI / 2, 0, 0], edgeLines);
        [
          [-hs, 0.01, -hs],
          [hs, 0.01, -hs],
          [hs, 0.01, hs],
          [-hs, 0.01, hs],
        ].forEach(([vx, vy, vz]) => addVertexMarker(modelGroup, vx, vy, vz));

        const triGeo = createPolygonTriangleGeometry([
          [-hs, 0],
          [hs, 0],
          [0, slantH],
        ]);

        const createSide = (px: number, pz: number, rotY: number, mat: THREE.Material) => {
          const holder = new THREE.Group();
          holder.position.set(px, 0.01, pz);
          holder.rotation.y = rotY;
          const flap = new THREE.Group();
          addFaceWithEdges(flap, triGeo, mat, [0, 0, 0], [0, 0, 0], edgeLines);
          addVertexMarker(flap, 0, slantH, 0);
          holder.add(flap);
          modelGroup.add(holder);
          return flap;
        };

        const frontFlap = createSide(0, hs, 0, primaryMat);
        const backFlap = createSide(0, -hs, Math.PI, primaryMat);
        const rightFlap = createSide(hs, 0, Math.PI / 2, secondaryMat);
        const leftFlap = createSide(-hs, 0, -Math.PI / 2, secondaryMat);

        foldRefs = {
          type: 'limas',
          pivots: { frontFlap, backFlap, rightFlap, leftFlap },
          customUpdate: (prog: number) => {
            // Closed: tilt inward by -foldAngle around local X (so apex meets at center)
            // Open: tilt outward to +PI/2 around local X (flat on ground)
            const targetAngle = THREE.MathUtils.lerp(-foldAngle, Math.PI / 2, prog);
            frontFlap.rotation.x = targetAngle;
            backFlap.rotation.x = targetAngle;
            rightFlap.rotation.x = targetAngle;
            leftFlap.rotation.x = targetAngle;
          },
          labelAnchors: [
            { id: 's', text: `s = ${sCm} cm`, pos: new THREE.Vector3(0, -0.15, hs + 0.35) },
            { id: 't', text: `t = ${tCm} cm`, pos: new THREE.Vector3(0, t * 0.55, 0) },
          ],
        };
      } else if (solid === 'tabung') {
        const segs = 40;
        const bottomCircle = new THREE.CircleGeometry(r, segs);
        addFaceWithEdges(modelGroup, bottomCircle, baseMat, [0, 0.01, 0], [-Math.PI / 2, 0, 0], edgeLines);

        // Top circle hinged at back edge (0, t, -r)
        const topPivot = new THREE.Group();
        topPivot.position.set(0, t + 0.01, -r);
        const topCircle = new THREE.CircleGeometry(r, segs);
        addFaceWithEdges(topPivot, topCircle, secondaryMat, [0, 0, r], [-Math.PI / 2, 0, 0], edgeLines);
        modelGroup.add(topPivot);

        // Unrollable lateral wall (anchored at back line x=0, z=-r)
        const wallGeo = new THREE.PlaneGeometry(2 * Math.PI * r, t, segs, 1);
        const basePos = wallGeo.attributes.position.array.slice() as Float32Array;
        const wallMesh = new THREE.Mesh(wallGeo, primaryMat);
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        const wallWire = new THREE.LineSegments(new THREE.EdgesGeometry(wallGeo, 25), edgeMat);
        wallMesh.add(wallWire);
        edgeLines.push(wallWire);
        modelGroup.add(wallMesh);

        foldRefs = {
          type: 'tabung',
          pivots: { topPivot, wallMesh },
          customUpdate: (prog: number) => {
            // Interpolate curvature from full cylinder (prog=0) to flat sheet (prog=1)
            const posAttr = wallGeo.attributes.position as THREE.BufferAttribute;
            const arcTotal = 2 * Math.PI * r;
            // When prog -> 1, theta -> 0 (radius -> infinity)
            const maxAngle = THREE.MathUtils.lerp(2 * Math.PI, 0.001, prog);
            const R = arcTotal / maxAngle;

            for (let i = 0; i < posAttr.count; i++) {
              const u = basePos[i * 3]; // -arcTotal/2 to +arcTotal/2
              const v = basePos[i * 3 + 1]; // -t/2 to +t/2
              const angle = u / R;
              const x = R * Math.sin(angle);
              // Back edge anchored at z = -r; when closed (prog=0, R=r), center is at z=0
              const zOffset = R * (1 - Math.cos(angle));
              const z = -r + zOffset;
              posAttr.setXYZ(i, x, v + t / 2 + 0.01, z);
            }
            posAttr.needsUpdate = true;
            wallGeo.computeVertexNormals();
            topPivot.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2, prog);
          },
          labelAnchors: [
            { id: 'r', text: `r = ${rCm} cm`, pos: new THREE.Vector3(r * 0.55, t + 0.25, 0) },
            { id: 'd', text: `d = ${2 * rCm} cm`, pos: new THREE.Vector3(0, -0.18, r + 0.25) },
            { id: 't', text: `t = ${tCm} cm`, pos: new THREE.Vector3(r + 0.4, t / 2, 0) },
          ],
        };
      } else if (solid === 'kerucut') {
        const segs = 40;
        const bottomCircle = new THREE.CircleGeometry(r, segs);
        addFaceWithEdges(modelGroup, bottomCircle, baseMat, [0, 0.01, 0], [-Math.PI / 2, 0, 0], edgeLines);

        // Cone lateral surface constructed in polar UV grid so it can smoothly flatten into a circular sector
        const slant = Math.sqrt(r * r + t * t);
        const coneGeo = new THREE.PlaneGeometry(1, 1, segs, 6);
        const baseUV = coneGeo.attributes.uv.array.slice() as Float32Array;
        const coneMesh = new THREE.Mesh(coneGeo, primaryMat);
        coneMesh.castShadow = true;
        coneMesh.receiveShadow = true;
        modelGroup.add(coneMesh);

        // Rim outline for cone
        const rimPoints: THREE.Vector3[] = [];
        for (let i = 0; i <= segs; i++) rimPoints.push(new THREE.Vector3());
        const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPoints);
        const rimLine = new THREE.Line(rimGeo, edgeMat);
        modelGroup.add(rimLine);
        edgeLines.push(rimLine as unknown as THREE.LineSegments);

        addVertexMarker(modelGroup, 0, t + 0.01, 0);

        foldRefs = {
          type: 'kerucut',
          pivots: { coneMesh },
          customUpdate: (prog: number) => {
            const posAttr = coneGeo.attributes.position as THREE.BufferAttribute;
            // Closed: cone around Y axis, radius r, height t
            // Open (prog=1): flat sector on Y=0.02 lying behind z=-r
            const sectorAngle = (2 * Math.PI * r) / slant;
            const currentApexY = THREE.MathUtils.lerp(t + 0.01, 0.02, prog);
            const currentApexZ = THREE.MathUtils.lerp(0, -r - slant, prog);

            for (let i = 0; i < posAttr.count; i++) {
              const u = baseUV[i * 2]; // 0 to 1 around circumference
              const v = baseUV[i * 2 + 1]; // 0 (base rim) to 1 (apex)

              // Closed 3D cone coordinates
              const phiClosed = (u - 0.5) * 2 * Math.PI;
              const cx = (1 - v) * r * Math.sin(phiClosed);
              const cy = 0.01 + v * t;
              const cz = -(1 - v) * r * Math.cos(phiClosed);

              // Open 2D sector coordinates lying on floor anchored near back edge (0, 0.02, -r)
              const phiOpen = (u - 0.5) * sectorAngle;
              const distFromApex = (1 - v) * slant;
              const ox = distFromApex * Math.sin(phiOpen);
              const oy = 0.02;
              const oz = currentApexZ + distFromApex * Math.cos(phiOpen);

              posAttr.setXYZ(
                i,
                THREE.MathUtils.lerp(cx, ox, prog),
                THREE.MathUtils.lerp(cy, oy, prog),
                THREE.MathUtils.lerp(cz, oz, prog)
              );
            }
            posAttr.needsUpdate = true;
            coneGeo.computeVertexNormals();

            // Update rim edge line
            const rimAttr = rimGeo.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              const phiClosed = (u - 0.5) * 2 * Math.PI;
              const cx = r * Math.sin(phiClosed);
              const cz = -r * Math.cos(phiClosed);
              const phiOpen = (u - 0.5) * sectorAngle;
              const ox = slant * Math.sin(phiOpen);
              const oz = -r - slant + slant * Math.cos(phiOpen);
              rimAttr.setXYZ(
                i,
                THREE.MathUtils.lerp(cx, ox, prog),
                THREE.MathUtils.lerp(0.01, 0.02, prog),
                THREE.MathUtils.lerp(cz, oz, prog)
              );
            }
            rimAttr.needsUpdate = true;
            // Suppress unused warning
            void currentApexY;
          },
          labelAnchors: [
            { id: 'r', text: `r = ${rCm} cm`, pos: new THREE.Vector3(r * 0.55, 0.2, 0) },
            { id: 't', text: `t = ${tCm} cm`, pos: new THREE.Vector3(-0.35, t * 0.55, 0) },
            { id: 's', text: `s = ${Math.round(slant * scaleFactor)} cm`, pos: new THREE.Vector3(r * 0.7, t * 0.5, 0.25) },
          ],
        };
      } else {
        // Bola with interactive meridian slices opening
        const sliceCount = 8;
        const sliceGroups: THREE.Group[] = [];
        for (let i = 0; i < sliceCount; i++) {
          const phiStart = (i / sliceCount) * Math.PI * 2;
          const phiLen = (Math.PI * 2) / sliceCount;
          const luneGeo = new THREE.SphereGeometry(r, 12, 24, phiStart, phiLen, 0, Math.PI);
          const luneGroup = new THREE.Group();
          luneGroup.position.set(0, r + 0.05, 0);
          const luneMesh = new THREE.Mesh(luneGeo, i % 2 === 0 ? primaryMat : secondaryMat);
          luneMesh.castShadow = true;
          const wire = new THREE.LineSegments(new THREE.EdgesGeometry(luneGeo, 28), edgeMat);
          luneMesh.add(wire);
          edgeLines.push(wire);
          luneGroup.add(luneMesh);
          modelGroup.add(luneGroup);
          sliceGroups.push(luneGroup);
        }
        // Center radius indicator line
        const radLineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, r + 0.05, 0),
          new THREE.Vector3(r, r + 0.05, 0),
        ]);
        const radLine = new THREE.Line(radLineGeo, new THREE.LineBasicMaterial({ color: 0x7c3aed }));
        modelGroup.add(radLine);
        addVertexMarker(modelGroup, 0, r + 0.05, 0);

        foldRefs = {
          type: 'bola',
          pivots: {},
          customUpdate: (prog: number) => {
            sliceGroups.forEach((grp, idx) => {
              const midAngle = ((idx + 0.5) / sliceCount) * Math.PI * 2;
              const spread = prog * 0.85;
              grp.position.set(
                Math.sin(midAngle) * spread,
                r + 0.05,
                Math.cos(midAngle) * spread
              );
            });
          },
          labelAnchors: [
            { id: 'r', text: `r = ${rCm} cm`, pos: new THREE.Vector3(r * 0.65, r + 0.25, 0) },
            { id: 'd', text: `d = ${2 * rCm} cm`, pos: new THREE.Vector3(0, -0.1, r + 0.25) },
          ],
        };
      }

      updateNetFold();
    };

    const updateNetFold = () => {
      const st = sceneStateRef.current;
      if (!st || !foldRefs) return;

      const prog = st.netProgress;
      const p = foldRefs.pivots;

      if (foldRefs.type === 'kubus' || foldRefs.type === 'balok') {
        const angle = prog * (Math.PI / 2);
        if (p.frontPivot) p.frontPivot.rotation.x = angle;
        if (p.backPivot) p.backPivot.rotation.x = -angle;
        if (p.topPivot) p.topPivot.rotation.x = -angle;
        if (p.leftPivot) p.leftPivot.rotation.z = angle;
        if (p.rightPivot) p.rightPivot.rotation.z = -angle;
      } else if (foldRefs.type === 'prisma') {
        const angle = prog * (Math.PI / 2);
        if (p.frontPivot) p.frontPivot.rotation.x = -angle;
        if (p.topPivot) p.topPivot.rotation.x = -angle;
        if (p.leftInner) p.leftInner.rotation.x = angle;
        if (p.rightInner) p.rightInner.rotation.x = angle;
      } else if (foldRefs.customUpdate) {
        foldRefs.customUpdate(prog);
      }

      edgeLines.forEach((e) => {
        e.visible = st.showEdges;
      });
      vertexMeshes.forEach((v) => {
        v.visible = st.showVertices;
      });
    };

    let renderBusy = false;
    let renderDirty = false;
    let frameId = 0;
    let isDisposed = false;

    const projectLabels = () => {
      const st = sceneStateRef.current;
      if (!st || !foldRefs || !st.showLabels) {
        setLabelPositions([]);
        return;
      }
      const w = container.clientWidth;
      const h = container.clientHeight;
      const next: DimLabelOverlay[] = foldRefs.labelAnchors.map((a) => {
        _projVec.copy(a.pos).project(camera);
        const visible = _projVec.z < 1 && _projVec.z > -1;
        return {
          id: a.id,
          text: a.text,
          x: ((_projVec.x + 1) / 2) * w,
          y: ((-_projVec.y + 1) / 2) * h,
          visible,
        };
      });
      setLabelPositions(next);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    let lastCamCheck = performance.now();

    const requestRender = () => {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastCamCheck) / 1000, 0.05);
        lastCamCheck = now;

        const st = sceneStateRef.current;
        let stillMoving = false;
        if (st?.targetCameraPos) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, st.targetCameraPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, st.targetCameraPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, st.targetCameraPos.z, 7, dt);
          if (camera.position.distanceTo(st.targetCameraPos) < 0.04) {
            camera.position.copy(st.targetCameraPos);
            st.targetCameraPos = null;
          } else {
            stillMoving = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        projectLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) requestRender();
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    sceneStateRef.current = {
      selectedSolid,
      dimS,
      dimP,
      dimL,
      dimT,
      dimR,
      netProgress,
      showEdges,
      showVertices,
      showLabels,
      transparentMode,
      targetCameraPos: null,
      rebuildModel,
      updateNetFold,
      requestRender,
    };

    controls.addEventListener('start', () => {
      if (sceneStateRef.current) sceneStateRef.current.targetCameraPos = null;
    });
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    rebuildModel();
    requestRender();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      clearGroup(modelGroup);
      vertexGeo.dispose();
      primaryMat.dispose();
      secondaryMat.dispose();
      baseMat.dispose();
      edgeMat.dispose();
      vertexMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync structural state changes to Three.js without tearing down canvas
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st) return;
    st.selectedSolid = selectedSolid;
    st.dimS = dimS;
    st.dimP = dimP;
    st.dimL = dimL;
    st.dimT = dimT;
    st.dimR = dimR;
    st.transparentMode = transparentMode;
    st.showEdges = showEdges;
    st.showVertices = showVertices;
    st.showLabels = showLabels;
    st.rebuildModel();
    st.requestRender();
  }, [selectedSolid, dimS, dimP, dimL, dimT, dimR, transparentMode, showEdges, showVertices, showLabels]);

  // Sync fast net progress updates
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st) return;
    st.netProgress = netProgress;
    st.updateNetFold();
    st.requestRender();
  }, [netProgress]);

  const applyCameraPreset = (preset: ViewPreset) => {
    setViewPreset(preset);
    const st = sceneStateRef.current;
    if (!st) return;
    const dist = netProgress > 0.4 ? 9.5 : 7.4;
    if (preset === 'isometric') st.targetCameraPos = new THREE.Vector3(5.2, 4.3, 5.8);
    if (preset === 'front') st.targetCameraPos = new THREE.Vector3(0, 1.5, dist);
    if (preset === 'top') st.targetCameraPos = new THREE.Vector3(0.01, dist + 1.5, 0.01);
    if (preset === 'side') st.targetCameraPos = new THREE.Vector3(dist, 1.8, 0);
    st.requestRender();
  };

  const meta = SOLIDS_META[selectedSolid];

  return (
    <div className="relative w-full h-[calc(100vh-120px)] min-h-[540px] max-h-[820px] rounded-2xl overflow-hidden border border-slate-200 bg-[#F4F7FB] shadow-sm">
      {/* Isolated WebGL mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Dimension Labels */}
      {showLabels &&
        labelPositions.map(
          (lbl) =>
            lbl.visible && (
              <div
                key={lbl.id}
                style={{
                  transform: `translate(${Math.round(lbl.x)}px, ${Math.round(lbl.y)}px) translate(-50%, -50%)`,
                }}
                className="pointer-events-none absolute top-0 left-0 z-10 px-2 py-0.5 rounded-md bg-[#0F2547]/90 text-white font-mono text-[11px] font-medium shadow-xs whitespace-nowrap"
              >
                {lbl.text}
              </div>
            )
        )}

      {/* WebGL error fallback */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F4F7FB] p-6 text-center">
          <Box className="w-12 h-12 text-[#0F2547] mb-3" />
          <p className="font-display font-bold text-[#0F2547] text-lg">Mode Visualisasi 3D Terbatas</p>
          <p className="text-sm text-slate-600 max-w-md mt-1">{webglError}</p>
        </div>
      )}

      {/* Top Minimal Info Bar (Unobstructive) */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-white/95 border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-[#0F2547] transition-colors cursor-pointer"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-sm sm:text-base text-[#0F2547]">
                Lab 3D · {meta.name}
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
              {meta.faces} Sisi · {meta.edges} Rusuk · {meta.vertices} Titik Sudut
            </p>
          </div>
        </div>

        {/* Formula & Live Readout */}
        <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2 shadow-xs text-right hidden sm:block">
          <div className="text-[11px] text-slate-500 font-mono">
            {meta.volumeFormula} · {meta.surfaceFormula}
          </div>
          <div className="text-xs font-semibold text-[#0F2547] font-mono tabular-nums mt-0.5">
            V = {mathReadout.volume} · L = {mathReadout.surface}
          </div>
        </div>
      </div>

      {/* Solid Selector Strip (Top below header) */}
      <div className="absolute top-[68px] left-3 right-3 z-10 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pointer-events-auto">
        {SOLID_LIST.map((solidKey) => {
          const active = selectedSolid === solidKey;
          return (
            <button
              key={solidKey}
              type="button"
              onClick={() => handleSelectSolid(solidKey)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                active
                  ? 'bg-[#0F2547] text-white border-[#0F2547] shadow-xs'
                  : 'bg-white/95 text-[#0F2547] border-slate-200 hover:bg-sky-50'
              }`}
            >
              {SOLIDS_META[solidKey].name}
            </button>
          );
        })}
      </div>

      {/* Unified Collapsible Bottom Control Dock */}
      <div
        className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[780px] transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse Toggle Handle */}
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-xl bg-white border border-b-0 border-slate-200 text-[11px] font-semibold text-[#0F2547] shadow-xs cursor-pointer hover:bg-slate-50"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Buka Kontrol 3D' : 'Sembunyikan Panel'}</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-md">
          {/* Dock Tabs + Mobile Readout */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('net')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'net' ? 'bg-white text-[#0F2547] shadow-xs' : 'text-slate-600 hover:text-[#0F2547]'
                }`}
              >
                Jaring-Jaring
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('size')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'size' ? 'bg-white text-[#0F2547] shadow-xs' : 'text-slate-600 hover:text-[#0F2547]'
                }`}
              >
                Ukuran
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('view')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'view' ? 'bg-white text-[#0F2547] shadow-xs' : 'text-slate-600 hover:text-[#0F2547]'
                }`}
              >
                Sudut & Rusuk
              </button>
            </div>

            <div className="text-[11px] font-mono text-slate-600 tabular-nums sm:hidden">
              V: <strong className="text-[#0F2547]">{mathReadout.volume}</strong>
            </div>
            <div className="hidden sm:block text-[11px] font-mono text-slate-500">
              Seret layar untuk putar 360° · Cubit/Gulir untuk zoom
            </div>
          </div>

          {activeTab === 'net' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="net-slider" className="text-xs font-semibold text-[#0F2547]">
                  Buka Jaring-Jaring: <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(netProgress * 100)}%</span>
                </label>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnimatingNet(false);
                      setNetAnimationDirection(1);
                      setNetProgress((current) => Math.min(current, 0.999));
                      requestAnimationFrame(() => setIsAnimatingNet(true));
                    }}
                    disabled={netProgress >= 1 && !isAnimatingNet}
                    className="inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-semibold hover:bg-[#6D28D9] disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Play className="w-3.5 h-3.5" /><span>Buka otomatis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnimatingNet(false);
                      setNetAnimationDirection(-1);
                      setNetProgress((current) => Math.max(current, 0.001));
                      requestAnimationFrame(() => setIsAnimatingNet(true));
                    }}
                    disabled={netProgress <= 0 && !isAnimatingNet}
                    className="inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F2547] hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Play className="w-3.5 h-3.5 rotate-180" /><span>Tutup otomatis</span>
                  </button>
                  {isAnimatingNet && <button
                    type="button"
                    onClick={() => setIsAnimatingNet(false)}
                    className="inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F2547] hover:bg-slate-50 cursor-pointer"
                  ><Pause className="w-3.5 h-3.5"/><span>Jeda</span></button>}
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnimatingNet(false);
                      setNetProgress(0);
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Reset bentuk tertutup"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <input
                id="net-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={netProgress}
                onChange={(e) => {
                  setIsAnimatingNet(false);
                  setNetProgress(parseFloat(e.target.value));
                }}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
              <p className="text-[11px] text-slate-600">{meta.netDescription}</p>
            </div>
          )}

          {activeTab === 'size' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(selectedSolid === 'kubus' || selectedSolid === 'prisma' || selectedSolid === 'limas') && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[#0F2547]">Rusuk / Sisi Alas (s)</span>
                    <span className="font-mono tabular-nums text-[#0284C7]">{Math.round(dimS * 2.5)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={1.6}
                    max={4.0}
                    step={0.4}
                    value={dimS}
                    onChange={(e) => setDimS(parseFloat(e.target.value))}
                    className="w-full accent-[#06B6D4]"
                  />
                </div>
              )}
              {selectedSolid === 'balok' && (
                <>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#0F2547]">Panjang (p)</span>
                      <span className="font-mono tabular-nums text-[#0284C7]">{Math.round(dimP * 2.5)} cm</span>
                    </div>
                    <input
                      type="range"
                      min={2.0}
                      max={4.4}
                      step={0.4}
                      value={dimP}
                      onChange={(e) => setDimP(parseFloat(e.target.value))}
                      className="w-full accent-[#06B6D4]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#0F2547]">Lebar (l)</span>
                      <span className="font-mono tabular-nums text-[#0284C7]">{Math.round(dimL * 2.5)} cm</span>
                    </div>
                    <input
                      type="range"
                      min={1.4}
                      max={3.4}
                      step={0.4}
                      value={dimL}
                      onChange={(e) => setDimL(parseFloat(e.target.value))}
                      className="w-full accent-[#06B6D4]"
                    />
                  </div>
                </>
              )}
              {(selectedSolid === 'tabung' || selectedSolid === 'kerucut' || selectedSolid === 'bola') && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[#0F2547]">Jari-jari (r)</span>
                    <span className="font-mono tabular-nums text-[#0284C7]">{Math.round(dimR * 2.5)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.4}
                    step={0.2}
                    value={dimR}
                    onChange={(e) => setDimR(parseFloat(e.target.value))}
                    className="w-full accent-[#06B6D4]"
                  />
                </div>
              )}
              {selectedSolid !== 'kubus' && selectedSolid !== 'bola' && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[#0F2547]">Tinggi (t)</span>
                    <span className="font-mono tabular-nums text-[#7C3AED]">{Math.round(dimT * 2.5)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={1.6}
                    max={4.0}
                    step={0.4}
                    value={dimT}
                    onChange={(e) => setDimT(parseFloat(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'view' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['isometric', 'front', 'top', 'side'] as ViewPreset[]).map((vp) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => applyCameraPreset(vp)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                      viewPreset === vp
                        ? 'bg-[#0F2547] text-white border-[#0F2547]'
                        : 'bg-slate-50 text-[#0F2547] border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {vp === 'isometric' ? 'Isometrik' : vp === 'front' ? 'Depan' : vp === 'top' ? 'Atas' : 'Samping'}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowEdges((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    showEdges ? 'bg-sky-50 text-[#0284C7] border-sky-200' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Rusuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowVertices((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    showVertices ? 'bg-sky-50 text-[#0284C7] border-sky-200' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Titik Sudut</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    showLabels ? 'bg-purple-50 text-[#7C3AED] border-purple-200' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Label</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransparentMode((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    transparentMode ? 'bg-purple-50 text-[#7C3AED] border-purple-200' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Transparan</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
