<template>
  <div class="home">
    <canvas id="renderCanvas"></canvas>
    <div class="crosshair">+</div>
    <div class="player-info">
      <div>Health: {{ health }}</div>
      <div>Cars: {{ carCount }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,
         MeshBuilder, StandardMaterial, Texture, Color3, SceneLoader,
         ShadowGenerator, PointLight, PhysicsImpostor } from '@babylonjs/core';
import '@babylonjs/loaders';

const health = ref(100);
const carCount = ref(45);

onMounted(() => {
  const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement;
  const engine = new Engine(canvas);
  const scene = new Scene(engine);

  // 启用物理引擎（使用内置物理引擎）
  scene.enablePhysics(new Vector3(0, -9.81, 0));

  // 设置场景环境
  scene.createDefaultEnvironment({
    createGround: false,
    createSkybox: true,
    skyboxSize: 2000,
    skyboxColor: new Color3(0.6, 0.8, 1.0)
  });

  // 主光源
  const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
  light.intensity = 0.6;

  // 方向光（阳光）
  const sunLight = new DirectionalLight("sunLight", new Vector3(-1, -1, -0.5), scene);
  sunLight.intensity = 0.8;
  sunLight.position = new Vector3(100, 100, 50);

  // 创建停车场地面
  const ground = MeshBuilder.CreateGround("ground", { width: 200, height: 150 }, scene);
  const groundMaterial = new StandardMaterial("groundMat", scene);
  groundMaterial.diffuseColor = new Color3(0.4, 0.4, 0.4);
  ground.material = groundMaterial;
  // 地面物理属性
  ground.physicsImpostor = new PhysicsImpostor(ground, PhysicsImpostor.BoxImpostor, { mass: 0, restitution: 0.1 }, scene);

  // 创建停车位标线
  const createParkingLine = (position: Vector3, rotation: number, width: number, depth: number) => {
    const line = MeshBuilder.CreateGround("parkingLine", { width, height: depth }, scene);
    line.position = position;
    line.rotation.y = rotation;
    const lineMat = new StandardMaterial("lineMat", scene);
    lineMat.diffuseColor = new Color3(1, 1, 1); // 白色标线
    line.material = lineMat;
  };

  // 创建停车位（网格布局）
  const parkingSpots = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const x = -70 + col * 18;
      const z = -50 + row * 16;
      
      // 停车位边框
      createParkingLine(new Vector3(x, 0.01, z - 6), 0, 0.2, 12);
      createParkingLine(new Vector3(x, 0.01, z + 6), 0, 0.2, 12);
      createParkingLine(new Vector3(x - 8, 0.01, z), Math.PI/2, 0.2, 16);
      createParkingLine(new Vector3(x + 8, 0.01, z), Math.PI/2, 0.2, 16);
      
      parkingSpots.push(new Vector3(x, 0, z));
    }
  }

  // 创建主要道路标线
  const createRoadLine = (position: Vector3, rotation: number, width: number, depth: number) => {
    const line = MeshBuilder.CreateGround("roadLine", { width, height: depth }, scene);
    line.position = position;
    line.rotation.y = rotation;
    const lineMat = new StandardMaterial("roadLineMat", scene);
    lineMat.diffuseColor = new Color3(1, 1, 0); // 黄色道路标线
    line.material = lineMat;
  };

  // 主干道标线
  createRoadLine(new Vector3(0, 0.01, 0), 0, 0.3, 150);
  createRoadLine(new Vector3(0, 0.01, 30), Math.PI/2, 0.3, 200);
  createRoadLine(new Vector3(0, 0.01, -30), Math.PI/2, 0.3, 200);

  // 创建简单汽车模型
  const createCar = (position: Vector3, color: Color3) => {
    const car = MeshBuilder.CreateBox("car", { width: 4, height: 1.5, depth: 8 }, scene);
    car.position = position;
    const carMat = new StandardMaterial("carMat", scene);
    carMat.diffuseColor = color;
    car.material = carMat;
    
    // 车辆碰撞体
    car.physicsImpostor = new PhysicsImpostor(car, PhysicsImpostor.BoxImpostor, { mass: 0, restitution: 0 }, scene);

    // 车轮
    const wheelPositions = [
      new Vector3(position.x - 1.5, position.y - 0.5, position.z - 2.5),
      new Vector3(position.x + 1.5, position.y - 0.5, position.z - 2.5),
      new Vector3(position.x - 1.5, position.y - 0.5, position.z + 2.5),
      new Vector3(position.x + 1.5, position.y - 0.5, position.z + 2.5)
    ];

    wheelPositions.forEach((pos, i) => {
      const wheel = MeshBuilder.CreateCylinder(`wheel${i}`, { diameter: 1, height: 0.5 }, scene);
      wheel.position = pos;
      wheel.rotation.z = Math.PI / 2;
      const wheelMat = new StandardMaterial("wheelMat", scene);
      wheelMat.diffuseColor = new Color3(0.2, 0.2, 0.2);
      wheel.material = wheelMat;
      // 车轮碰撞体
      wheel.physicsImpostor = new PhysicsImpostor(wheel, PhysicsImpostor.CylinderImpostor, { mass: 0, restitution: 0 }, scene);
    });

    return car;
  };

  // 在停车位放置汽车
  const colors = [
    new Color3(1, 0, 0), new Color3(0, 0, 1), new Color3(0, 1, 0),
    new Color3(1, 1, 0), new Color3(1, 0, 1), new Color3(0, 1, 1),
    new Color3(0.5, 0.5, 0.5), new Color3(1, 0.5, 0)
  ];

  parkingSpots.forEach((spot, i) => {
    if (Math.random() > 0.3) { // 70%的停车位有车
      const color = colors[i % colors.length];
      createCar(new Vector3(spot.x, 0.75, spot.z), color);
    }
  });

  // 创建路灯
  const createStreetLight = (position: Vector3) => {
    const pole = MeshBuilder.CreateCylinder("pole", { diameter: 0.3, height: 8 }, scene);
    pole.position = new Vector3(position.x, 4, position.z);
    const poleMat = new StandardMaterial("poleMat", scene);
    poleMat.diffuseColor = new Color3(0.3, 0.3, 0.3);
    pole.material = poleMat;
    // 路灯杆碰撞体
    pole.physicsImpostor = new PhysicsImpostor(pole, PhysicsImpostor.CylinderImpostor, { mass: 0, restitution: 0 }, scene);

    const light = MeshBuilder.CreateSphere("lightBulb", { diameter: 1 }, scene);
    light.position = new Vector3(position.x, 8, position.z);
    const lightMat = new StandardMaterial("lightMat", scene);
    lightMat.diffuseColor = new Color3(1, 1, 0.8);
    lightMat.emissiveColor = new Color3(0.5, 0.5, 0.2);
    light.material = lightMat;

    // 点光源
    const pointLight = new PointLight("pointLight", new Vector3(position.x, 8, position.z), scene);
    pointLight.intensity = 0.5;
    pointLight.range = 20;
  };

  // 放置路灯
  for (let i = -80; i <= 80; i += 40) {
    createStreetLight(new Vector3(i, 0, 40));
    createStreetLight(new Vector3(i, 0, -40));
  }

  // 创建停车场周围建筑物
  const createBuilding = (position: Vector3, size: Vector3, color: Color3) => {
    const building = MeshBuilder.CreateBox("building", {
      width: size.x,
      height: size.y,
      depth: size.z
    }, scene);
    building.position = position;
    const buildingMat = new StandardMaterial("buildingMat", scene);
    buildingMat.diffuseColor = color;
    building.material = buildingMat;
    // 建筑物碰撞体
    building.physicsImpostor = new PhysicsImpostor(building, PhysicsImpostor.BoxImpostor, { mass: 0, restitution: 0 }, scene);
  };

  // 购物中心
  createBuilding(new Vector3(-120, 10, 0), new Vector3(40, 20, 80), new Color3(0.8, 0.7, 0.6));
  // 办公楼
  createBuilding(new Vector3(120, 15, 20), new Vector3(30, 30, 60), new Color3(0.6, 0.6, 0.8));
  // 小商店
  createBuilding(new Vector3(110, 5, -50), new Vector3(20, 10, 30), new Color3(0.7, 0.8, 0.6));

  // 玩家角色
  let player: any;
  let camera: ArcRotateCamera;

  camera = new ArcRotateCamera(
    "camera",
    Math.PI,
    Math.PI / 3,
    20,
    new Vector3(0, 0, 0),
    scene
  );
  camera.attachControl(canvas, true);
  scene.activeCamera = camera;

  // 创建简单的玩家角色
  player = MeshBuilder.CreateCapsule("player", { radius: 0.5, height: 2 }, scene);
  player.position = new Vector3(0, 1, 60);
  const playerMat = new StandardMaterial("playerMat", scene);
  playerMat.diffuseColor = new Color3(1, 0.5, 0);
  player.material = playerMat;
  // 玩家物理属性
  player.physicsImpostor = new PhysicsImpostor(player, PhysicsImpostor.CapsuleImpostor, { mass: 1, restitution: 0.1 }, scene);
  
  camera.setTarget(player.position);

  // 键盘控制
  const keys = { w: false, s: false, a: false, d: false };
  const moveSpeed = 3;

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
      let moveX = 0, moveZ = 0;
      
      if (keys.w) {
        moveX += Math.cos(camera.alpha) * moveSpeed;
        moveZ -= Math.sin(camera.alpha) * moveSpeed;
      }
      if (keys.s) {
        moveX -= Math.cos(camera.alpha) * moveSpeed;
        moveZ += Math.sin(camera.alpha) * moveSpeed;
      }
      if (keys.a) {
        moveX += Math.sin(camera.alpha) * moveSpeed;
        moveZ += Math.cos(camera.alpha) * moveSpeed;
      }
      if (keys.d) {
        moveX -= Math.sin(camera.alpha) * moveSpeed;
        moveZ -= Math.cos(camera.alpha) * moveSpeed;
      }

      // 使用物理引擎移动玩家
      if (moveX !== 0 || moveZ !== 0) {
        const velocity = new Vector3(moveX, player.physicsImpostor.getLinearVelocity().y, moveZ);
        player.physicsImpostor.setLinearVelocity(velocity);
      } else {
        // 停止移动时保持Y轴速度，重置X和Z轴速度
        const currentVelocity = player.physicsImpostor.getLinearVelocity();
        player.physicsImpostor.setLinearVelocity(new Vector3(0, currentVelocity.y, 0));
      }

      // 第三人称摄像机跟随
      const followDistance = 15;
      const followHeight = 10;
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
