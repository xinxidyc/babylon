<template>
  <div class="nature-scene">
    <canvas ref="canvasRef" class="babylon-canvas"></canvas>
    
    <div class="scene-info">
      <div class="info-panel">
        <h3>自然环境场景</h3>
        <div>鼠标: 观察场景</div>
        <div>滚轮: 缩放</div>
        <div>小鸟数量: {{ birdCount }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders';

const canvasRef = ref<HTMLCanvasElement>();
let engine: BABYLON.Engine;
let scene: BABYLON.Scene;
let camera: BABYLON.ArcRotateCamera;
let birds: BABYLON.Mesh[] = [];
const birdCount = ref(0);

// 初始化场景
const initScene = async () => {
  if (!canvasRef.value) return;

  // 创建引擎和场景
  engine = new BABYLON.Engine(canvasRef.value, true);
  scene = new BABYLON.Scene(engine);

  // 创建相机
  camera = new BABYLON.ArcRotateCamera(
    "camera",
    Math.PI / 6,
    Math.PI / 3,
    80,
    new BABYLON.Vector3(0, 0, 0),
    scene
  );
  camera.attachControl(canvasRef.value);
  camera.setTarget(BABYLON.Vector3.Zero());

  // 创建天空盒
  const skyBox = BABYLON.MeshBuilder.CreateSphere("skyBox", { diameter: 400 }, scene);
  const skyMaterial = new BABYLON.StandardMaterial("skyMat", scene);
  skyMaterial.backFaceCulling = false;
  skyMaterial.diffuseColor = new BABYLON.Color3(0.5, 0.8, 1.0);
  skyMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
  skyBox.material = skyMaterial;

  // 创建光源
  const sunLight = new BABYLON.DirectionalLight("sunLight", new BABYLON.Vector3(-0.5, -1, -0.5), scene);
  sunLight.intensity = 1.0;
  sunLight.diffuse = new BABYLON.Color3(1, 0.95, 0.8);

  const ambientLight = new BABYLON.HemisphericLight("ambientLight", new BABYLON.Vector3(0, 1, 0), scene);
  ambientLight.intensity = 0.3;
  ambientLight.diffuse = new BABYLON.Color3(0.8, 0.9, 1);

  // 创建复杂山地地形
  createComplexTerrain();

  // 创建水面
  createWater();

  // 创建森林
  createForest();

  // 创建小鸟
  createBirds();

  // 渲染循环
  engine.runRenderLoop(() => {
    animateBirds();
    scene.render();
  });
};

// 创建复杂山地地形
const createComplexTerrain = () => {
  const terrainSize = 150;
  const subdivisions = 128;
  
  // 使用网络高度图
  const heightMapUrls = [
    "https://www.babylonjs-playground.com/textures/heightMap.png",
    "https://playground.babylonjs.com/textures/heightMap.png",
    "https://raw.githubusercontent.com/BabylonJS/Assets/master/textures/heightMap.png"
  ];
  
  const heightMapUrl = heightMapUrls[2];
  
  // 从网络高度图创建地形
  const terrain = BABYLON.MeshBuilder.CreateGroundFromHeightMap("terrain", 
    heightMapUrl, {
      width: terrainSize,
      height: terrainSize,
      subdivisions: subdivisions,
      minHeight: 2,
      maxHeight: 50,
      onReady: (mesh) => {
        console.log("地形创建成功");
        createTerrainMaterialSimple(mesh);
      }
    }, scene);
  
  return terrain;
};

// 获取地形在指定位置的高度
const getTerrainHeight = (x: number, z: number): number => {
  const terrainSize = 150;
  const normalizedX = (x + terrainSize / 2) / terrainSize;
  const normalizedZ = (z + terrainSize / 2) / terrainSize;
  
  if (normalizedX < 0 || normalizedX > 1 || normalizedZ < 0 || normalizedZ > 1) {
    return 5;
  }
  
  // 简单的高度估算
  const baseHeight = 5;
  const variation = Math.sin(normalizedX * Math.PI * 4) * Math.cos(normalizedZ * Math.PI * 3) * 15;
  
  return Math.max(baseHeight + variation, 2);
};

// 简化的地形材质
const createTerrainMaterialSimple = (terrain: BABYLON.Mesh) => {
  const terrainMaterial = new BABYLON.StandardMaterial("terrainMat", scene);
  terrainMaterial.diffuseColor = new BABYLON.Color3(0.4, 0.6, 0.3);
  terrainMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
  terrain.material = terrainMaterial;
};

// 创建水面
const createWater = () => {
  const water = BABYLON.MeshBuilder.CreateGround("water", { width: 25, height: 15 }, scene);
  water.position = new BABYLON.Vector3(10, 0.1, 5);
  
  const waterMaterial = new BABYLON.StandardMaterial("waterMat", scene);
  waterMaterial.diffuseColor = new BABYLON.Color3(0.2, 0.5, 0.8);
  waterMaterial.specularColor = new BABYLON.Color3(0.8, 0.9, 1);
  waterMaterial.alpha = 0.8;
  water.material = waterMaterial;

  // 添加水波动画
  scene.registerBeforeRender(() => {
    waterMaterial.diffuseColor = new BABYLON.Color3(
      0.2 + Math.sin(Date.now() * 0.002) * 0.1,
      0.5 + Math.sin(Date.now() * 0.003) * 0.1,
      0.8 + Math.sin(Date.now() * 0.001) * 0.1
    );
  });
};

// 创建森林
const createForest = () => {
  const treePositions = [
    { x: -30, z: -20 }, { x: -35, z: -15 }, { x: -25, z: -18 },
    { x: -10, z: -25 }, { x: -5, z: -28 }, { x: -15, z: -22 },
    { x: 10, z: -15 }, { x: 15, z: -18 }, { x: 8, z: -12 },
    { x: 25, z: 10 }, { x: 30, z: 15 }, { x: 20, z: 12 },
    { x: -20, z: 25 }, { x: -15, z: 30 }, { x: -25, z: 28 }
  ];

  treePositions.forEach((pos, index) => {
    // 获取地形高度
    const terrainHeight = getTerrainHeight(pos.x, pos.z);
    const trunkHeight = 4 + Math.random() * 3;
    
    // 树干
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk${index}`, { 
      diameter: 0.8, 
      height: trunkHeight 
    }, scene);
    trunk.position = new BABYLON.Vector3(pos.x, terrainHeight + trunkHeight / 2, pos.z);
    
    const trunkMaterial = new BABYLON.StandardMaterial(`trunkMat${index}`, scene);
    trunkMaterial.diffuseColor = new BABYLON.Color3(0.4, 0.2, 0.1);
    trunk.material = trunkMaterial;

    // 树冠
    const crownDiameter = 4 + Math.random() * 3;
    const crown = BABYLON.MeshBuilder.CreateSphere(`crown${index}`, { 
      diameter: crownDiameter 
    }, scene);
    crown.position = new BABYLON.Vector3(pos.x, terrainHeight + trunkHeight + crownDiameter / 2, pos.z);
    
    const crownMaterial = new BABYLON.StandardMaterial(`crownMat${index}`, scene);
    crownMaterial.diffuseColor = new BABYLON.Color3(
      0.1 + Math.random() * 0.2,
      0.4 + Math.random() * 0.3,
      0.1 + Math.random() * 0.1
    );
    crown.material = crownMaterial;
  });
};

// 创建小鸟
const createBirds = () => {
  const birdPositions = [
    { x: -20, z: -10 },
    { x: 15, z: -20 },
    { x: 25, z: 15 },
    { x: -15, z: 25 },
    { x: 10, z: 10 },
    { x: -25, z: 0 }
  ];

  birdPositions.forEach((pos, index) => {
    // 获取地形高度并在其上方飞行
    const terrainHeight = getTerrainHeight(pos.x, pos.z);
    const flyHeight = terrainHeight + 15 + index * 3; // 在地形上方15-30单位高度飞行
    
    // 鸟身体
    const birdBody = BABYLON.MeshBuilder.CreateSphere(`birdBody${index}`, { 
      diameter: 0.4 
    }, scene);
    birdBody.position = new BABYLON.Vector3(pos.x, flyHeight, pos.z);
    
    const bodyMaterial = new BABYLON.StandardMaterial(`bodyMat${index}`, scene);
    bodyMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.6, 0.4);
    birdBody.material = bodyMaterial;

    // 鸟翅膀（简化为椭圆）
    const leftWing = BABYLON.MeshBuilder.CreateSphere(`leftWing${index}`, { 
      diameter: 0.5 
    }, scene);
    leftWing.scaling = new BABYLON.Vector3(0.1, 0.3, 1.2);
    leftWing.position = new BABYLON.Vector3(-0.25, 0, 0);
    leftWing.parent = birdBody;

    const rightWing = BABYLON.MeshBuilder.CreateSphere(`rightWing${index}`, { 
      diameter: 0.5 
    }, scene);
    rightWing.scaling = new BABYLON.Vector3(0.1, 0.3, 1.2);
    rightWing.position = new BABYLON.Vector3(0.25, 0, 0);
    rightWing.parent = birdBody;

    const wingMaterial = new BABYLON.StandardMaterial(`wingMat${index}`, scene);
    wingMaterial.diffuseColor = new BABYLON.Color3(0.6, 0.4, 0.2);
    leftWing.material = wingMaterial;
    rightWing.material = wingMaterial;

    birds.push(birdBody);
  });

  birdCount.value = birds.length;
};

// 小鸟飞行动画
const animateBirds = () => {
  const time = Date.now() * 0.001;
  
  birds.forEach((bird, index) => {
    const speed = 0.3 + index * 0.05;
    const radius = 20 + index * 3;
    const centerX = (index % 2 === 0) ? -10 : 20;
    const centerZ = (index % 3 === 0) ? -15 : 15;
    
    // 计算新位置
    const newX = centerX + Math.cos(time * speed + index) * radius;
    const newZ = centerZ + Math.sin(time * speed + index) * radius;
    
    // 根据地形高度调整飞行高度
    const terrainHeight = getTerrainHeight(newX, newZ);
    const baseHeight = terrainHeight + 15 + index * 2;
    const heightVariation = Math.sin(time * speed * 2 + index) * 5;
    
    bird.position.x = newX;
    bird.position.z = newZ;
    bird.position.y = baseHeight + heightVariation;
    
    // 鸟的朝向
    bird.rotation.y = time * speed + index + Math.PI / 2;
    
    // 翅膀扇动
    if (bird.getChildren().length > 0) {
      const wingFlap = Math.sin(time * 8 + index) * 0.4;
      bird.getChildren()[0].rotation.z = wingFlap;
      bird.getChildren()[1].rotation.z = -wingFlap;
    }
  });
};

onMounted(async () => {
  await initScene();
  
  // 窗口大小调整
  window.addEventListener('resize', () => {
    if (engine) {
      engine.resize();
    }
  });
});

onUnmounted(() => {
  if (engine) {
    engine.dispose();
  }
});
</script>

<style scoped>
.nature-scene {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(to bottom, #87CEEB 0%, #98FB98 100%);
}

.babylon-canvas {
  width: 100%;
  height: 100%;
  display: block;
  outline: none;
}

.scene-info {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

.info-panel {
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  padding: 15px;
  border-radius: 8px;
  font-family: 'Arial', sans-serif;
  font-size: 14px;
  line-height: 1.6;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.info-panel h3 {
  margin: 0 0 10px 0;
  color: #2c5530;
  font-size: 16px;
}

.info-panel div {
  margin: 3px 0;
}
</style>
