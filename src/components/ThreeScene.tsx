import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import styled from 'styled-components';

const SceneContainer = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  cursor: grab;
  background: linear-gradient(135deg, #87CEEB 0%, #98D8E8 100%);

  &:active {
    cursor: grabbing;
  }
`;

const LoadingOverlay = styled.div<{ $visible: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: ${props => props.$visible ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.4rem;
  z-index: 100;
  flex-direction: column;
  gap: 1.5rem;
`;

const ProgressBar = styled.div`
  width: 300px;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ $progress: number }>`
  width: ${props => props.$progress}%;
  height: 100%;
  background: linear-gradient(90deg, #1f4782, #4a8bc2);
  transition: width 0.3s ease;
`;

const LoadingSpinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const SceneInfo = styled.div<{ $activeMenu: string | null }>`
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 15px;
  border-radius: 10px;
  font-family: 'Monaco', monospace;
  font-size: 0.9rem;
  z-index: 50;
  max-width: 300px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  
  ${props => props.$activeMenu === 'location' && `
    border-left: 4px solid #FF6B6B;
  `}
  ${props => props.$activeMenu === 'measurement' && `
    border-left: 4px solid #F39C12;
  `}
  ${props => props.$activeMenu === 'overlay' && `
    border-left: 4px solid #3498DB;
  `}
`;

// Tileset JSON data structure
interface TilesetData {
  asset: {
    version: string;
  };
  geometricError: number;
  properties: {
    Height: { maximum: number; minimum: number };
    Latitude: { maximum: number; minimum: number };
    Longitude: { maximum: number; minimum: number };
  };
  root: {
    boundingVolume: {
      box: number[];
    };
    children?: Array<{
      boundingVolume: { box: number[] };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      content?: any;
      geometricError: number;
      children?: Array<{
        boundingVolume: { box: number[] };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        content?: any;
        geometricError: number;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        children?: any[];
      }>;
    }>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    content?: any;
    geometricError: number;
    refine?: string;
    transform?: number[];
  };
}

interface ThreeSceneProps {
  activeMenu: string | null;
}

export default function ThreeScene({ activeMenu }: ThreeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshGroupRef = useRef<THREE.Group | null>(null);
  const locationMarkersRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');
  const [sceneStats, setSceneStats] = useState({
    meshCount: 0,
    triangles: 0,
    vertices: 0
  });

  // Enhanced camera control state
  const mouseRef = useRef({ 
    x: 0, y: 0, 
    isDown: false, 
    button: 0 
  });
  const cameraControlsRef = useRef({
    rotation: { x: -0.4, y: 0.2 },
    position: { distance: 400, targetX: 0, targetY: 0, targetZ: 0 }
  });

  // Location data from the provided JSON
  const locationData = [
    [114.18726492024082, 22.276819697160406, 11.7],
    [114.18606090801396, 22.27736911770671, 12.11],
    [114.18540295100668, 22.276454198368764, 10.41]
  ];

  // Your provided tileset JSON data
  const tilesetData: TilesetData = {
    "asset": { "version": "1.0" },
    "geometricError": 10000.0,
    "properties": {
      "Height": { "maximum": 58.274002483125578, "minimum": -5.3664030068401241 },
      "Latitude": { "maximum": 0.3888305605839647, "minimum": 0.38878278830867713 },
      "Longitude": { "maximum": 1.9929572311422612, "minimum": 1.9928980120560145 }
    },
    "root": {
      "boundingVolume": {
        "box": [392.74591018377919, 392.74591018369188, 392.74591018462672, 392.74591018369551, 0.0, 0.0, 0.0, 392.74591018369551, 0.0, 0.0, 0.0, 392.74591018369563]
      },
      "children": [
        {
          "boundingVolume": {
            "box": [196.37295509193143, 196.37295509184412, 196.37295509277902, 196.37295509184776, 0.0, 0.0, 0.0, 196.37295509184776, 0.0, 0.0, 0.0, 196.37295509184781]
          },
          "children": [
            {
              "boundingVolume": {
                "box": [98.186477546007552, 98.186477545920241, 98.186477546855173, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923907]
              },
              "content": { "uri": "Data/c00/tileset.json" },
              "geometricError": 12.273309693240485
            },
            {
              "boundingVolume": {
                "box": [294.55943263785537, 98.186477545920241, 98.186477546855173, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923907]
              },
              "content": { "uri": "Data/c01/tileset.json" },
              "geometricError": 12.273309693240485
            },
            {
              "boundingVolume": {
                "box": [98.186477546007524, 294.55943263776805, 98.186477546855158, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923893]
              },
              "content": { "uri": "Data/c02/tileset.json" },
              "geometricError": 12.273309693240485
            },
            {
              "boundingVolume": {
                "box": [294.55943263785537, 294.55943263776805, 98.186477546855158, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923879, 0.0, 0.0, 0.0, 98.186477545923893]
              },
              "content": { "uri": "Data/c03/tileset.json" },
              "geometricError": 12.273309693240485
            }
          ],
          "content": {
            "boundingVolume": {
              "box": [224.57217664772341, 197.26647756091364, 86.890228598566225, 168.17373353605578, 0.0, 0.0, 0.0, 151.5469328947799, 0.0, 0.0, 0.0, 31.816559370633328]
            },
            "uri": "Data/b0.b3dm"
          },
          "geometricError": 24.54661938648097
        }
      ],
      "content": {
        "boundingVolume": {
          "box": [231.23879119611769, 197.26647756091364, 86.890228598566225, 174.84034808445006, 0.0, 0.0, 0.0, 151.5469328947799, 0.0, 0.0, 0.0, 31.816559370633332]
        },
        "uri": "Data/a.b3dm"
      },
      "geometricError": 49.093238772961939,
      "refine": "REPLACE",
      "transform": [-0.9122224413473291, -0.40969527395653327, -2.0139055353918245e-17, 0.0, 0.15530455955762523, -0.34579921585099677, 0.92536662793589441, 0.0, -0.37911833414242957, 0.84414020447702709, 0.37907334897424827, 0.0, -2419078.4392265077, 5386691.6716567241, 2402616.9880305221, 1.0]
    }
  };

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const init = async () => {
      if (!mountRef.current) return;

      try {
        // Step 1: Initialize Three.js Scene
        setLoadingMessage('Initializing 3D Scene...');
        setLoadingProgress(10);
        
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87CEEB);
        scene.fog = new THREE.Fog(0x87CEEB, 100, 1200);
        sceneRef.current = scene;

        // Step 2: Setup Camera
        setLoadingMessage('Setting up Camera...');
        setLoadingProgress(20);
        
        const aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        const camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);
        // Initial camera position - will be adjusted after mesh loading
        camera.position.set(300, 200, 300);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        // Step 3: Setup Renderer
        setLoadingMessage('Initializing Renderer...');
        setLoadingProgress(30);
        
        const renderer = new THREE.WebGLRenderer({ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        });
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        rendererRef.current = renderer;

        mountRef.current.appendChild(renderer.domElement);

        // Step 4: Setup Lighting
        setLoadingMessage('Setting up Lighting...');
        setLoadingProgress(40);
        setupLighting(scene);

        // Step 5: Parse 3D Tileset Data
        setLoadingMessage('Loading 3D Mesh...');
        setLoadingProgress(60);
        await parseAndCreate3DObjects(scene);

        // Step 6: Add Location Markers
        setLoadingMessage('Placing Location Markers...');
        setLoadingProgress(80);
        await createLocationMarkers(scene);

        // Step 7: Setup Controls
        setLoadingMessage('Initializing Controls...');
        setLoadingProgress(90);
        setupMouseControls(renderer.domElement);

        // Step 8: Center Camera on Mesh
        centerCameraOnMesh();

        // Step 9: Start Animation
        setLoadingMessage('Starting Renderer...');
        setLoadingProgress(95);
        animate();

        // Step 10: Final Setup
        window.addEventListener('resize', handleResize);
        
        // Complete loading
        setLoadingMessage('Ready!');
        setLoadingProgress(100);
        
        setTimeout(() => {
          setIsLoading(false);
        }, 500);

      } catch (error) {
        console.error('Error initializing scene:', error);
        setLoadingMessage('Error loading scene');
        setTimeout(() => setIsLoading(false), 1000);
      }
    };

    init();
    
    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      if (currentMount && rendererRef.current?.domElement) {
        currentMount.removeChild(rendererRef.current.domElement);
      }
      
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Update scene based on active menu
    if (meshGroupRef.current && activeMenu) {
      updateSceneForActiveMenu(activeMenu);
    }
  }, [activeMenu]);


  const setupLighting = (scene: THREE.Scene) => {
    // Ambient light for general illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    // Main directional light (sun) with shadows
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(300, 400, 200);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 1000;
    directionalLight.shadow.camera.left = -400;
    directionalLight.shadow.camera.right = 400;
    directionalLight.shadow.camera.top = 400;
    directionalLight.shadow.camera.bottom = -400;
    scene.add(directionalLight);

    // Fill lights for better illumination
    const fillLight1 = new THREE.DirectionalLight(0x87CEEB, 0.4);
    fillLight1.position.set(-200, 200, -200);
    scene.add(fillLight1);

    const fillLight2 = new THREE.DirectionalLight(0xFFE4B5, 0.3);
    fillLight2.position.set(200, 100, -100);
    scene.add(fillLight2);

    // Hemisphere light for sky/ground ambient
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x362d1d, 0.4);
    scene.add(hemisphereLight);
  };

  const parseAndCreate3DObjects = async (scene: THREE.Scene) => {
    console.log('Parsing tileset data:', tilesetData);

    const meshGroup = new THREE.Group();
    meshGroupRef.current = meshGroup;
    scene.add(meshGroup);

    let meshCount = 0;
    let totalTriangles = 0;
    let totalVertices = 0;

    // Parse the root and children to create 3D representations
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parseNode = (node: any, level: number = 0, parentPosition = new THREE.Vector3(0, 0, 0)) => {
      let centerX = 0, centerY = 0, centerZ = 0;
      
      if (node.boundingVolume && node.boundingVolume.box) {
        // Extract bounding box parameters
        const box = node.boundingVolume.box;
        centerX = box[0];
        centerY = box[1]; 
        centerZ = box[2];
        const halfX = box[3];
        const halfY = box[7];
        const halfZ = box[11];

        // Create geometry based on bounding volume
        const geometry = new THREE.BoxGeometry(
          Math.abs(halfX) * 2, 
          Math.abs(halfY) * 2, 
          Math.abs(halfZ) * 2
        );

        // Create material with level-based coloring
        const hue = (level * 60) % 360;
        const saturation = 70 - (level * 10);
        const lightness = 60 + (level * 5);
        const color = new THREE.Color().setHSL(hue / 360, saturation / 100, lightness / 100);
        
        const material = new THREE.MeshPhongMaterial({
          color: color,
          transparent: true,
          opacity: 0.8 - (level * 0.1),
          wireframe: level > 2 // Show wireframe for deeper levels
        });

        const mesh = new THREE.Mesh(geometry, material);
        
        // Scale down the coordinates to fit our scene
        const scale = 0.01;
        mesh.position.set(
          (centerX - parentPosition.x) * scale,
          (centerY - parentPosition.y) * scale,
          (centerZ - parentPosition.z) * scale
        );

        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add rotation based on geometric error for visual interest
        if (node.geometricError) {
          const rotSpeed = node.geometricError * 0.0001;
          mesh.userData = { rotSpeed, level };
        }

        meshGroup.add(mesh);
        meshCount++;
        totalTriangles += geometry.attributes.position.count / 3;
        totalVertices += geometry.attributes.position.count;

        console.log(`Created mesh at level ${level}:`, {
          position: mesh.position,
          size: { x: halfX * 2, y: halfY * 2, z: halfZ * 2 },
          geometricError: node.geometricError
        });
      }

      // Recursively process children
      if (node.children) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        node.children.forEach((child: any) => {
          parseNode(child, level + 1, new THREE.Vector3(centerX, centerY, centerZ));
        });
      }
    };

    // Start parsing from root
    parseNode(tilesetData.root);

    // Add ground plane for reference
    const groundGeometry = new THREE.PlaneGeometry(400, 400);
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x90EE90,
      transparent: true,
      opacity: 0.3
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -50;
    ground.receiveShadow = true;
    scene.add(ground);

    // Update stats
    setSceneStats({ meshCount, triangles: Math.floor(totalTriangles), vertices: totalVertices });

    console.log(`Scene created: ${meshCount} meshes, ${totalTriangles} triangles, ${totalVertices} vertices`);
  };

  const updateSceneForActiveMenu = (menu: string) => {
    if (!meshGroupRef.current) return;

    meshGroupRef.current.children.forEach((child, index) => {
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshPhongMaterial;
      
      switch (menu) {
        case 'location':
          // Highlight with red tones
          material.color.setHSL(0, 0.8, 0.6);
          material.emissive.setHSL(0, 0.3, 0.1);
          break;
        case 'measurement':
          // Highlight with orange/yellow tones
          material.color.setHSL(0.15, 0.9, 0.6);
          material.emissive.setHSL(0.15, 0.4, 0.1);
          break;
        case 'overlay':
          // Highlight with blue tones
          material.color.setHSL(0.6, 0.8, 0.6);
          material.emissive.setHSL(0.6, 0.3, 0.1);
          break;
        default: {
          // Reset to original colors
          const hue = ((index * 60) % 360) / 360;
          material.color.setHSL(hue, 0.7, 0.6);
          material.emissive.setHSL(0, 0, 0);
          break;
        }
      }
    });
  };

  // Convert GPS coordinates to 3D world coordinates
  const convertGPSTo3D = (longitude: number, latitude: number, elevation: number) => {
    // Calculate the center point of our location data for reference
    const centerLng = (114.18726492024082 + 114.18606090801396 + 114.18540295100668) / 3;
    const centerLat = (22.276819697160406 + 22.27736911770671 + 22.276454198368764) / 3;
    
    // Convert GPS to local coordinates (approximation for small areas)
    // Using a scale factor to convert to 3D world units
    const scale = 10000; // Adjust this to scale the spread of markers
    
    const x = (longitude - centerLng) * scale;
    const z = (latitude - centerLat) * scale;
    const y = elevation * 10; // Scale elevation
    
    return new THREE.Vector3(x, y, z);
  };

  // Create location markers at specified GPS coordinates
  const createLocationMarkers = async (scene: THREE.Scene) => {
    const markersGroup = new THREE.Group();
    locationMarkersRef.current = markersGroup;
    
    locationData.forEach((location, index) => {
      const [lng, lat, elevation] = location;
      const position = convertGPSTo3D(lng, lat, elevation);
      
      // Create marker geometry - a distinctive blue marker
      const markerGeometry = new THREE.ConeGeometry(8, 20, 8);
      const markerMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x1f4782, // Blue color as specified
        emissive: 0x0a1e36,
        shininess: 100
      });
      
      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.copy(position);
      marker.castShadow = true;
      
      // Add a base sphere
      const baseGeometry = new THREE.SphereGeometry(5, 16, 16);
      const baseMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x1f4782,
        emissive: 0x051222
      });
      const base = new THREE.Mesh(baseGeometry, baseMaterial);
      base.position.set(position.x, position.y - 10, position.z);
      base.castShadow = true;
      
      // Add glow effect
      const glowGeometry = new THREE.SphereGeometry(12, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x4a8bc2,
        transparent: true,
        opacity: 0.3
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.copy(position);
      
      // Add to group
      markersGroup.add(marker);
      markersGroup.add(base);
      markersGroup.add(glow);
      
      // Store marker data for animation
      marker.userData = { index, originalY: position.y };
      glow.userData = { index, originalScale: glow.scale.clone() };
      
      console.log(`Created marker ${index + 1} at GPS [${lng}, ${lat}, ${elevation}] -> 3D [${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}]`);
    });
    
    scene.add(markersGroup);
  };

  // Center camera on the main mesh
  const centerCameraOnMesh = () => {
    if (!meshGroupRef.current || !cameraRef.current) return;
    
    // Calculate bounding box of the mesh group
    const box = new THREE.Box3().setFromObject(meshGroupRef.current);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    
    // Calculate optimal camera distance based on mesh size
    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = maxDim * 2; // Adjust multiplier as needed
    
    // Update camera controls to center on the mesh
    cameraControlsRef.current.position.targetX = center.x;
    cameraControlsRef.current.position.targetY = center.y;
    cameraControlsRef.current.position.targetZ = center.z;
    cameraControlsRef.current.position.distance = Math.max(distance, 200);
    
    console.log(`Camera centered on mesh: center=${center.x.toFixed(1)}, ${center.y.toFixed(1)}, ${center.z.toFixed(1)}, distance=${cameraControlsRef.current.position.distance.toFixed(1)}`);
  };

  // Enhanced mouse controls with better responsiveness
  const setupMouseControls = (canvas: HTMLCanvasElement) => {
    const onMouseDown = (event: MouseEvent) => {
      event.preventDefault();
      mouseRef.current.isDown = true;
      mouseRef.current.button = event.button;
      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
      
      if (event.button === 0) { // Left click - rotate
        canvas.style.cursor = 'grabbing';
      } else if (event.button === 2) { // Right click - pan
        canvas.style.cursor = 'move';
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!mouseRef.current.isDown || !cameraRef.current) return;

      const deltaX = event.clientX - mouseRef.current.x;
      const deltaY = event.clientY - mouseRef.current.y;
      
      if (mouseRef.current.button === 0) {
        // Left mouse button - rotate camera
        const rotSpeed = 0.008;
        cameraControlsRef.current.rotation.y -= deltaX * rotSpeed;
        cameraControlsRef.current.rotation.x -= deltaY * rotSpeed;
        
        // Clamp vertical rotation
        cameraControlsRef.current.rotation.x = Math.max(
          -Math.PI / 2 + 0.1, 
          Math.min(Math.PI / 2 - 0.1, cameraControlsRef.current.rotation.x)
        );
      } else if (mouseRef.current.button === 2) {
        // Right mouse button - pan camera
        const camera = cameraRef.current;
        const panSpeed = cameraControlsRef.current.position.distance * 0.001;
        
        // Get camera's right and up vectors for proper panning
        const cameraMatrix = new THREE.Matrix4();
        cameraMatrix.makeRotationFromQuaternion(camera.quaternion);
        
        const right = new THREE.Vector3().setFromMatrixColumn(cameraMatrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(cameraMatrix, 1);
        
        // Pan the target position
        right.multiplyScalar(-deltaX * panSpeed);
        up.multiplyScalar(deltaY * panSpeed);
        
        cameraControlsRef.current.position.targetX += right.x + up.x;
        cameraControlsRef.current.position.targetY += right.y + up.y;
        cameraControlsRef.current.position.targetZ += right.z + up.z;
      }

      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
    };

    const onMouseUp = () => {
      mouseRef.current.isDown = false;
      canvas.style.cursor = 'grab';
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      
      const zoomSpeed = cameraControlsRef.current.position.distance * 0.001;
      const minDistance = 50;
      const maxDistance = 2000;
      
      cameraControlsRef.current.position.distance += event.deltaY * zoomSpeed;
      cameraControlsRef.current.position.distance = Math.max(
        minDistance, 
        Math.min(maxDistance, cameraControlsRef.current.position.distance)
      );
    };

    const onContextMenu = (event: MouseEvent) => {
      event.preventDefault(); // Disable right-click context menu
    };

    // Keyboard controls
    const onKeyDown = (event: KeyboardEvent) => {
      const moveSpeed = 20;
      
      switch (event.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          cameraControlsRef.current.position.targetZ -= moveSpeed;
          break;
        case 's':
        case 'arrowdown':
          cameraControlsRef.current.position.targetZ += moveSpeed;
          break;
        case 'a':
        case 'arrowleft':
          cameraControlsRef.current.position.targetX -= moveSpeed;
          break;
        case 'd':
        case 'arrowright':
          cameraControlsRef.current.position.targetX += moveSpeed;
          break;
        case 'q':
          cameraControlsRef.current.position.targetY += moveSpeed;
          break;
        case 'e':
          cameraControlsRef.current.position.targetY -= moveSpeed;
          break;
        case 'r':
          // Reset camera to center on mesh
          centerCameraOnMesh();
          break;
      }
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);

    // Cleanup function
    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
    };
  };

  const animate = () => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    animationIdRef.current = requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Update camera position based on controls
    const { rotation, position } = cameraControlsRef.current;
    const camera = cameraRef.current;
    
    camera.position.x = position.targetX + Math.cos(rotation.y) * Math.cos(rotation.x) * position.distance;
    camera.position.y = position.targetY + Math.sin(rotation.x) * position.distance;
    camera.position.z = position.targetZ + Math.sin(rotation.y) * Math.cos(rotation.x) * position.distance;
    
    camera.lookAt(position.targetX, position.targetY, position.targetZ);

    // Animate meshes if they have rotation data
    if (meshGroupRef.current) {
      meshGroupRef.current.children.forEach((child) => {
        if (child.userData.rotSpeed) {
          child.rotation.y += child.userData.rotSpeed;
          child.rotation.x += child.userData.rotSpeed * 0.5;
          
          // Subtle floating animation based on level
          const level = child.userData.level || 0;
          child.position.y += Math.sin(time * 0.5 + level) * 0.2;
        }
      });
    }

    // Animate location markers
    if (locationMarkersRef.current) {
      locationMarkersRef.current.children.forEach((child) => {
        if (child.userData.index !== undefined) {
          const index = child.userData.index;
          
          if (child.userData.originalY !== undefined) {
            // Animate marker bobbing
            const bobHeight = 3;
            const bobSpeed = 1 + index * 0.3; // Slight variation per marker
            child.position.y = child.userData.originalY + Math.sin(time * bobSpeed) * bobHeight;
            
            // Rotate marker slowly
            child.rotation.y += 0.01;
          }
          
          if (child.userData.originalScale) {
            // Animate glow pulsing
            const pulseScale = 1 + Math.sin(time * 2 + index) * 0.2;
            child.scale.copy(child.userData.originalScale).multiplyScalar(pulseScale);
          }
        }
      });
    }

    rendererRef.current.render(sceneRef.current, camera);
  };

  const handleResize = () => {
    if (!mountRef.current || !cameraRef.current || !rendererRef.current) return;
    
    const camera = cameraRef.current;
    const renderer = rendererRef.current;
    
    camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
  };


  const getSceneInfoText = () => {
    const info = [
      `Active Mode: ${activeMenu || 'None'}`,
      `Meshes: ${sceneStats.meshCount}`,
      `Triangles: ${sceneStats.triangles.toLocaleString()}`,
      `Vertices: ${sceneStats.vertices.toLocaleString()}`,
      '',
      'Controls:',
      'Mouse: Rotate view',
      'Scroll: Zoom in/out',
      'Tabs: Change visualization'
    ];
    
    return info.join('\n');
  };

  return (
    <SceneContainer ref={mountRef}>
      <LoadingOverlay $visible={isLoading}>
        <LoadingSpinner />
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
          Loading 3D Scene
        </div>
        <div style={{ fontSize: '1rem', opacity: 0.9, marginBottom: '1rem' }}>
          {loadingMessage}
        </div>
        <ProgressBar>
          <ProgressFill $progress={loadingProgress} />
        </ProgressBar>
        <div style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '0.5rem' }}>
          {loadingProgress}% Complete
        </div>
      </LoadingOverlay>

      {!isLoading && (
        <SceneInfo $activeMenu={activeMenu}>
          <pre>{getSceneInfoText()}</pre>
        </SceneInfo>
      )}
    </SceneContainer>
  );
}