<template>
  <div class="scene-container">
    <canvas id="renderCanvas"></canvas>
    <button class="music-btn" @click="toggleMusic">{{ musicPlaying ? '关闭音乐' : '开启音乐' }}</button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Engine, Scene, ArcRotateCamera, Vector3, MeshBuilder, StandardMaterial, Color3, SceneLoader, HemisphericLight, DirectionalLight, AnimationGroup } from '@babylonjs/core';
import '@babylonjs/loaders';
// 添加声音模块
import { Sound } from '@babylonjs/core/Audio/sound';

const musicPlaying = ref(true);
let bgm: Sound | null = null;

function toggleMusic() {
  if (bgm) {
    if (musicPlaying.value) {
      bgm.pause();
      musicPlaying.value = false;
    } else {
      bgm.play();
      musicPlaying.value = true;
    }
  }
}

onMounted(() => {
  const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement;
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);

  // 添加背景音乐
  bgm = new Sound("bgm", "/img/specrte.mp3", scene, null, {
    loop: true,
    autoplay: true,
    volume: 0.5
  });

  // 相机
  const camera = new ArcRotateCamera("camera", Math.PI / 2, Math.PI / 2.3, 180, new Vector3(0, 0, 0), scene);
  camera.attachControl(canvas, true);

  // 添加环境光和方向光
  const hemiLight = new HemisphericLight("hemiLight", new Vector3(0, 1, 0), scene);
  hemiLight.intensity = 0.8;
  hemiLight.diffuse = new Color3(1, 1, 1);
  hemiLight.groundColor = new Color3(0.5, 0.5, 0.5);

  const dirLight = new DirectionalLight("dirLight", new Vector3(-1, -2, -1), scene);
  dirLight.position = new Vector3(60, 100, 60);
  dirLight.intensity = 0.8;

  // 足球场地面（绿色）
  const field = MeshBuilder.CreateGround("field", { width: 120, height: 80 }, scene);
  const fieldMat = new StandardMaterial("fieldMat", scene);
  fieldMat.diffuseColor = new Color3(0.1, 0.6, 0.1);
  field.material = fieldMat;

  // 中线
  const midLine = MeshBuilder.CreateBox("midLine", { width: 0.3, height: 0.1, depth: 80 }, scene);
  midLine.position = new Vector3(0, 0.05, 0);
  const lineMat = new StandardMaterial("lineMat", scene);
  lineMat.diffuseColor = new Color3(1, 1, 1);
  midLine.material = lineMat;

  // 中圈
  const midCircle = MeshBuilder.CreateTorus("midCircle", { diameter: 18, thickness: 0.2 }, scene);
  midCircle.position = new Vector3(0, 0.06, 0);
  midCircle.rotation.x = Math.PI / 2;
  midCircle.material = lineMat;

  // 两端球门区矩形
  const createGoalArea = (x: number) => {
    const area = MeshBuilder.CreateBox("goalArea", { width: 18, height: 0.1, depth: 44 }, scene);
    area.position = new Vector3(x, 0.051, 0);
    area.material = lineMat;
  };
  createGoalArea(-51); // 左侧
  createGoalArea(51);  // 右侧

  // 球门
  const createGoal = (x: number) => {
    const post1 = MeshBuilder.CreateCylinder("goalPost1", { diameter: 0.5, height: 8 }, scene);
    post1.position = new Vector3(x, 4, -7.32 / 2);
    post1.material = lineMat;
    const post2 = MeshBuilder.CreateCylinder("goalPost2", { diameter: 0.5, height: 8 }, scene);
    post2.position = new Vector3(x, 4, 7.32 / 2);
    post2.material = lineMat;
    const crossbar = MeshBuilder.CreateBox("crossbar", { width: 0.5, height: 0.5, depth: 7.32 }, scene);
    crossbar.position = new Vector3(x, 8, 0);
    crossbar.material = lineMat;
  };
  createGoal(-60); // 左球门
  createGoal(60);  // 右球门

  // 角球弧
  const createCornerArc = (x: number, z: number, rot: number) => {
    const arc = MeshBuilder.CreateTorus("cornerArc", { diameter: 3, thickness: 0.15, arc: 0.5 }, scene);
    arc.position = new Vector3(x, 0.07, z);
    arc.rotation.y = rot;
    arc.rotation.x = Math.PI / 2;
    arc.material = lineMat;
  };
  createCornerArc(-60, -40, Math.PI);
  createCornerArc(-60, 40, Math.PI / 2);
  createCornerArc(60, -40, -Math.PI / 2);
  createCornerArc(60, 40, 0);

  // 足球
  const ball = MeshBuilder.CreateSphere("ball", { diameter: 2 }, scene);
  ball.position = new Vector3(0, 1, 0);
  const ballMat = new StandardMaterial("ballMat", scene);
  ballMat.diffuseColor = new Color3(1, 1, 1);
  ball.material = ballMat;

  // 随机滚动方向和速度
  let ballDir = new Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
  let ballSpeed = 0.7 + Math.random() * 1.2;

  // 每隔一段时间随机改变方向和速度
  setInterval(() => {
    ballDir = new Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
    ballSpeed = 0.7 + Math.random() * 1.2;
  }, 2000);

  // 加载 /img/people.glb 模型
  let people: any = null;
  let peopleAnimGroup: AnimationGroup | null = null;
  SceneLoader.ImportMesh(
    "",
    "/img/",
    "walking.glb",
    scene,
    (meshes, particleSystems, skeletons, animationGroups) => {
      if (meshes.length > 0) {
        people = meshes[0];
        people.position = new Vector3(10, 1, 0);
        people.scaling = new Vector3(1, 1, 1);
        // 假设只有一个动画组
        if (animationGroups && animationGroups.length > 0) {
          peopleAnimGroup = animationGroups[0];
          peopleAnimGroup.stop();
        }
      }
    }
  );

  // 键盘控制足球和人物移动
  const keys = { w: false, s: false, a: false, d: false };
  const moveSpeed = 0.2;

  // 检查是否有移动按键被按下
  function isMoving() {
    return keys.w || keys.s || keys.a || keys.d;
  }

  // 动画播放控制
  function updatePeopleAnimation() {
    if (peopleAnimGroup) {
      if (isMoving()) {
        if (!peopleAnimGroup.isPlaying) {
          peopleAnimGroup.play(true);
        }
      } else {
        if (peopleAnimGroup.isPlaying) {
          peopleAnimGroup.pause();
        }
      }
    }
  }

  window.addEventListener('keydown', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 's': keys.w = true; break;
      case 'w': keys.s = true; break;
      case 'd': keys.a = true; break;
      case 'a': keys.d = true; break;
    }
    updatePeopleAnimation();
  });
  window.addEventListener('keyup', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 's': keys.w = false; break;
      case 'w': keys.s = false; break;
      case 'd': keys.a = false; break;
      case 'a': keys.d = false; break;
    }
    updatePeopleAnimation();
  });

  engine.runRenderLoop(() => {
    // 球自动随机滚动
    ball.position.x += ballDir.x * ballSpeed;
    ball.position.z += ballDir.z * ballSpeed;

    // 边界检测，碰到边界反弹
    const fieldHalfW = 60 - 1, fieldHalfH = 40 - 1;
    if (ball.position.x > fieldHalfW) { ball.position.x = fieldHalfW; ballDir.x *= -1; }
    if (ball.position.x < -fieldHalfW) { ball.position.x = -fieldHalfW; ballDir.x *= -1; }
    if (ball.position.z > fieldHalfH) { ball.position.z = fieldHalfH; ballDir.z *= -1; }
    if (ball.position.z < -fieldHalfH) { ball.position.z = -fieldHalfH; ballDir.z *= -1; }

    // 键盘控制people.obj移动
    if (people) {
      let moveX = 0, moveZ = 0;
      if (keys.w) moveZ += moveSpeed;
      if (keys.s) moveZ -= moveSpeed;
      if (keys.a) moveX -= moveSpeed;
      if (keys.d) moveX += moveSpeed;
      // 以世界坐标为基准移动
      if (moveX !== 0 || moveZ !== 0) {
        let nextPos = people.position.add(new Vector3(moveX, 0, moveZ));
        // 边界检测，人物不能跑出球场
        const fieldHalfW = 60 - 1, fieldHalfH = 40 - 1;
        nextPos.x = Math.max(-fieldHalfW, Math.min(fieldHalfW, nextPos.x));
        nextPos.z = Math.max(-fieldHalfH, Math.min(fieldHalfH, nextPos.z));
        people.position = nextPos;

        // 控制模型朝向移动方向
        const angle = Math.atan2(moveX, moveZ); // z轴为前
        people.rotation.y = angle;
      }
    }

    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });
});
</script>

<style scoped>
.scene-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: relative;
}
#renderCanvas {
  width: 100vw;
  height: 100vh;
  display: block;
}
.music-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  padding: 8px 18px;
  font-size: 16px;
  background: rgba(255,255,255,0.85);
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
  user-select: none;
}
</style>
