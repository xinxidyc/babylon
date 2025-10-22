<template>
  <div class="home">
    <canvas id="renderCanvas"></canvas>
    <div class="crosshair">+</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, 
         MeshBuilder, StandardMaterial, Texture, Color3, SceneLoader,
         ShadowGenerator } from '@babylonjs/core';
import '@babylonjs/loaders';

const health = ref(100);
const remainingPlayers = ref(100);

onMounted(() => {
  const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement;
  const engine = new Engine(canvas);
  const scene = new Scene(engine);

  // 设置场景环境
  scene.createDefaultEnvironment({
    createGround: false,
    createSkybox: true,
    skyboxSize: 1000,
    skyboxColor: new Color3(0.5, 0.7, 0.8)
  });

  // 主光源
  const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
  light.intensity = 0.7;

  // 创建地形
  const ground = MeshBuilder.CreateGroundFromHeightMap(
    "ground",
    "https://playground.babylonjs.com/textures/heightMap.png",
    {
      width: 1000,
      height: 1000,
      subdivisions: 100,
      minHeight: 0,
      maxHeight: 50
    },
    scene
  );

  // 地形材质
  const groundMaterial = new StandardMaterial("groundMat", scene);
  groundMaterial.diffuseTexture = new Texture("https://playground.babylonjs.com/textures/grass.jpg", scene);
  groundMaterial.diffuseTexture.uScale = 100;
  groundMaterial.diffuseTexture.vScale = 100;
  ground.material = groundMaterial;

  // 加载玩家角色模型（如果没有合适模型，使用简单几何体代替）
  let player: any;
  let camera: ArcRotateCamera;

  // 创建一个默认相机，防止场景无相机时报错
  camera = new ArcRotateCamera(
    "defaultCamera",
    Math.PI,
    Math.PI / 3,
    15,
    new Vector3(0, 0, 0),
    scene
  );
  camera.attachControl(canvas, true);
  scene.activeCamera = camera;

  SceneLoader.ImportMesh(
    "",
    "src/assert/img/",
    "long.glb",
    scene,
    (meshes) => {
      console.log('模型加载结果:', meshes);
      player = meshes[0];
      player.scaling = new Vector3(4, 4, 4); // 放大
      // 获取地形中心点的高度，模型初始位置在草地上方
      const centerX = 0, centerZ = 0;
      const groundHeight = ground.getHeightAtCoordinates(centerX, centerZ);
      player.position = new Vector3(centerX, groundHeight + 15, centerZ);
      player.rotation.y = Math.PI / 2; // 沿y轴旋转90度
      camera.setTarget(player.position);
    }
  );

  // 创建建筑物
  const createBuilding = (position: Vector3, size: Vector3) => {
    const building = MeshBuilder.CreateBox("building", {
      height: size.y,
      width: size.x,
      depth: size.z
    }, scene);
    building.position = position;
    building.checkCollisions = true;

    const buildingMat = new StandardMaterial("buildingMat", scene);
    buildingMat.diffuseColor = new Color3(0.5, 0.5, 0.5);
    building.material = buildingMat;
  };

  // 添加一些建筑物
  [
    { pos: new Vector3(20, 5, 20), size: new Vector3(10, 10, 10) },
    { pos: new Vector3(-30, 7, -20), size: new Vector3(15, 14, 15) },
    { pos: new Vector3(0, 3, -40), size: new Vector3(8, 6, 8) }
  ].forEach(b => createBuilding(b.pos, b.size));

  // 键盘控制
  const keys = { w: false, s: false, a: false, d: false };
  const moveSpeed = 0.5;

  window.addEventListener('keydown', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 'w': keys.w = true; break;
      case 's': keys.s = true; break;
      case 'a': keys.a = true; break;
      case 'd': keys.d = true; break;
    }
  });

  window.addEventListener('keyup', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 'w': keys.w = false; break;
      case 's': keys.s = false; break;
      case 'a': keys.a = false; break;
      case 'd': keys.d = false; break;
    }
  });

  engine.runRenderLoop(() => {
    if (player && camera) {
      // 镜头跟随cartooncharacterboy.obj，键盘控制cartooncharacterboy.obj模型的移动

      // 计算相机朝向
      const cameraRotationY = Math.atan2(
        camera.position.x - player.position.x,
        camera.position.z - player.position.z
      );

      // 键盘控制模型移动（a左 d右 w前 s后，均以相机为参考方向）
      let moveX = 0, moveZ = 0;
      // 记录上一次移动方向
      if (!player.lastMoveDir) player.lastMoveDir = "";

      let newDir = "";
      if (keys.a) {
        moveX += Math.sin(camera.alpha) * moveSpeed;
        moveZ += Math.cos(camera.alpha) * moveSpeed;
        newDir = "a";
      }
      if (keys.d) {
        moveX -= Math.sin(camera.alpha) * moveSpeed;
        moveZ -= Math.cos(camera.alpha) * moveSpeed;
        newDir = "d";
      }
      if (keys.s) {
        moveX -= Math.cos(camera.alpha) * moveSpeed;
        moveZ += Math.sin(camera.alpha) * moveSpeed;
        newDir = "s";
      }
      if (keys.w) {
        moveX += Math.cos(camera.alpha) * moveSpeed;
        moveZ -= Math.sin(camera.alpha) * moveSpeed;
        newDir = "w";
      }

      if (moveX !== 0 || moveZ !== 0) {
        player.position.x += moveX;
        player.position.z += moveZ;
        // 获取地形高度并设置玩家Y坐标
        const height = ground.getHeightAtCoordinates(player.position.x, player.position.z);
        player.position.y = height + 18;
        // 只在第一次按键时转向
        if (player.lastMoveDir !== newDir && newDir !== "") {
          let rotateY: number | null = null;
          if (newDir === "a") rotateY = camera.alpha - Math.PI / 2;
          else if (newDir === "d") rotateY = camera.alpha + Math.PI / 2;
          else if (newDir === "s") rotateY = camera.alpha + Math.PI;
          else if (newDir === "w") rotateY = camera.alpha;
          if (rotateY !== null) player.rotation.y = rotateY;
        }
        player.lastMoveDir = newDir;
      } else {
        player.lastMoveDir = "";
      }

      // 镜头跟随cartooncharacterboy.obj模型（第三人称视角）
      const followDistance = 30;
      const followHeight = 20;
      const angle = camera.alpha;
      camera.position.x = player.position.x + Math.sin(angle) * followDistance;
      camera.position.z = player.position.z + Math.cos(angle) * followDistance;
      camera.position.y = player.position.y + followHeight;
      camera.target = player.position;
    }

    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });
});
</script>

<style scoped>
.home {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  position: relative;
}

#renderCanvas {
  width: 100%;
  height: 100%;
  touch-action: none;
}

.crosshair {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 24px;
  pointer-events: none;
}

.player-info {
  position: fixed;
  top: 20px;
  left: 20px;
  color: white;
  background: rgba(0, 0, 0, 0.5);
  padding: 10px;
  border-radius: 5px;
}
</style>
