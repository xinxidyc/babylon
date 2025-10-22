
export const groundset = (BABYLON, scene) => {
    const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 140, height: 140 }, scene); // 场地宽度和高度扩大一倍
    const groundMat = new BABYLON.StandardMaterial("groundMat");
    groundMat.diffuseTexture = new BABYLON.Texture("/img/grad2.webp"); // https://assets.babylonjs.com/environments/villagegreen.png
    groundMat.diffuseTexture.hasAlpha = true;
    ground.material = groundMat;

    //large ground
    const largeGroundMat = new BABYLON.StandardMaterial("largeGroundMat");
    largeGroundMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/valleygrass.png");

    const largeGround = BABYLON.MeshBuilder.CreateGroundFromHeightMap("largeGround", "https://assets.babylonjs.com/environments/villageheightmap.png" /* url to height map */, 
        {width:550, height:550, subdivisions: 20, minHeight:0, maxHeight: 4}, scene);
    largeGround.material = largeGroundMat;
    largeGround.position.y = -0.01;
}

export const skyboxset = (BABYLON, scene) => {
    const skybox = BABYLON.MeshBuilder.CreateBox("skyBox", {size:550}, scene);
    const skyboxMaterial = new BABYLON.StandardMaterial("skyBox", scene);
    skyboxMaterial.backFaceCulling = false;
    skyboxMaterial.reflectionTexture = new BABYLON.CubeTexture("/skybox/skybox", scene);
    skyboxMaterial.reflectionTexture.coordinatesMode = BABYLON.Texture.SKYBOX_MODE;
    skyboxMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
    skyboxMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
    skybox.material = skyboxMaterial;
}

export const treeset = (BABYLON, scene) => {
    const spriteManagerTrees = new BABYLON.SpriteManager("treesManager", "https://doc.babylonjs.com/img/getstarted/palmtree.png" , 2000, {width: 512, height: 1024}, scene);
    for (let i = 0; i < 200; i++) {
        const tree = new BABYLON.Sprite("tree", spriteManagerTrees);
        tree.position.x = -75 + Math.random() * (-100);
        tree.position.z = -20 + Math.random() * 150;
        tree.position.y = 0.5;
        tree.size = 15; // 调整树的大小
    }

    for (let i = 0; i < 200; i++) {
        const tree = new BABYLON.Sprite("tree", spriteManagerTrees);
        tree.position.x = Math.random() * (125) + 75;
        tree.position.z = Math.random() * -70;
        tree.position.y = 0.5;
        tree.size = 15; // 调整树的大小
    }
}

const createFountain = (name, position, scene, BABYLON) => {
    const fountainProfile = [
        new BABYLON.Vector3(0, 0, 0),
        new BABYLON.Vector3(0.165, 0, 0), // 再次缩小宽度
        new BABYLON.Vector3(0.835, 0.335, 0), // 再次缩小高度
        new BABYLON.Vector3(0.665, 0.335, 0),
        new BABYLON.Vector3(0.665, 0.085, 0),
        new BABYLON.Vector3(0.085, 0.165, 0),
        new BABYLON.Vector3(0.085, 1.25, 0), // 再次缩小高度
        new BABYLON.Vector3(0.25, 1.415, 0)  // 再次缩小高度
    ];
    const fountain = BABYLON.MeshBuilder.CreateLathe(name, {shape: fountainProfile, sideOrientation: BABYLON.Mesh.DOUBLESIDE}, scene);
    fountain.position = position;
    
    const particleSystem = new BABYLON.ParticleSystem(`particles_${name}`, 5000, scene);
    particleSystem.particleTexture = new BABYLON.Texture("/img/flare.png", scene);
    particleSystem.emitter = fountain;
    particleSystem.minEmitBox = new BABYLON.Vector3(-0.1, 1.415 / 2, -0.1);
    particleSystem.maxEmitBox = new BABYLON.Vector3(0.1, 1.415 / 2, 0.1);
    particleSystem.color1 = new BABYLON.Color4(0.7, 0.8, 1.0, 1.0);
    particleSystem.color2 = new BABYLON.Color4(0.2, 0.5, 1.0, 1.0);
    particleSystem.colorDead = new BABYLON.Color4(0, 0, 0.2, 0.0);
    particleSystem.minSize = 0.05;
    particleSystem.maxSize = 0.25;
    particleSystem.minLifeTime = 1;
    particleSystem.maxLifeTime = 3;
    particleSystem.emitRate = 200;
    particleSystem.gravity = new BABYLON.Vector3(0, -20, 0);
    particleSystem.direction1 = new BABYLON.Vector3(-1, 5, 1);
    particleSystem.direction2 = new BABYLON.Vector3(1, 5, -1);
    particleSystem.minEmitPower = 1;
    particleSystem.maxEmitPower = 3;
    particleSystem.updateSpeed = 0.025;
    particleSystem.start();
    
    return fountain;
};
export const ufoandfountain = (BABYLON, scene) => {
    const spriteManagerUFO = new BABYLON.SpriteManager("UFOManager", "https://assets.babylonjs.com/environments/ufo.png", 2, {width: 128, height: 76});
    const ufo = new BABYLON.Sprite("ufo", spriteManagerUFO);
    ufo.position.y = 9;
    ufo.position.x = -100;
    ufo.position.z = 16;
    ufo.playAnimation(10, 16, true, 125);

    createFountain("fountain", new BABYLON.Vector3(-90, 0, -30), scene, BABYLON);
    createFountain("fountain1", new BABYLON.Vector3(90, 0, 30), scene, BABYLON);
}

export const lampLightset = (BABYLON, scene) => {
    // 创建路灯函数
    const createLamp = (name, position, rotation = 0) => {
        // 创建路灯几何体
        const lampShape = [];
        for (let i = 0; i < 20; i++) {
            lampShape.push(new BABYLON.Vector3(Math.cos(i * Math.PI / 10) / 4, Math.sin(i * Math.PI / 10) / 4, 0));
        }
        lampShape.push(lampShape[0]);

        const lampPath = [];
        lampPath.push(new BABYLON.Vector3(2, 0, 0));
        lampPath.push(new BABYLON.Vector3(2, 2.5, 0));
        for (let i = 0; i < 20; i++) {
            lampPath.push(new BABYLON.Vector3(
                2.26 + Math.cos(Math.PI - i * Math.PI / 40) / 4,  
                2.5 + Math.sin(Math.PI - i * Math.PI / 40) / 4, 
                0
            ));
        }
        lampPath.push(new BABYLON.Vector3(2.55, 2.75, 0));

        const yellowMat = new BABYLON.StandardMaterial(`yellowMat_${name}`);
        yellowMat.emissiveColor = BABYLON.Color3.Yellow();

        const lamp = BABYLON.MeshBuilder.ExtrudeShape(name, {cap: BABYLON.Mesh.CAP_END, shape: lampShape, path: lampPath, scale: 0.125}, scene);
        lamp.position = position;
        lamp.rotation.y = rotation;
        
        // 创建灯泡
        const bulb = BABYLON.MeshBuilder.CreateSphere(`bulb_${name}`, {diameterX: 0.375, diameterZ: 0.2, diameterY: 0.2}, scene);
        bulb.material = yellowMat;
        bulb.parent = lamp;
        bulb.position.x = 2.5;
        bulb.position.y = 2.625;

        // 为每个灯泡创建独立的灯光
        const lampLight = new BABYLON.SpotLight(`lampLight_${name}`, BABYLON.Vector3.Zero(), new BABYLON.Vector3(0, -1, 0), Math.PI, 1, scene);
        lampLight.diffuse = BABYLON.Color3.Yellow();
        lampLight.parent = bulb;

        return lamp;
    };

    // 创建所有路灯
    createLamp("lamp1a", new BABYLON.Vector3(-30, 0, 60),Math.PI / 2);
    createLamp("lamp2a", new BABYLON.Vector3(0, 0, 60),Math.PI / 2);
    createLamp("lamp3a", new BABYLON.Vector3(30, 0, 60), Math.PI / 2);
    createLamp("lamp1", new BABYLON.Vector3(-70, 0, 0));
    createLamp("lamp2", new BABYLON.Vector3(-70, 0, -10));
    createLamp("lamp3", new BABYLON.Vector3(-70, 0, 10));
    createLamp("lamp4", new BABYLON.Vector3(-70, 0, 20));
    createLamp("lamp5", new BABYLON.Vector3(-70, 0, 30));
    createLamp("lamp6", new BABYLON.Vector3(-70, 0, 40));
    createLamp("lamp7", new BABYLON.Vector3(-70, 0, 50));
    createLamp("lamp8", new BABYLON.Vector3(-70, 0, -20));
    createLamp("lamp9", new BABYLON.Vector3(-70, 0, -30));
    createLamp("lamp10", new BABYLON.Vector3(-70, 0, -40));
    createLamp("lamp11", new BABYLON.Vector3(-70, 0, -50));
    createLamp("lamp12", new BABYLON.Vector3(-70, 0, -60));

    createLamp("lamp1b", new BABYLON.Vector3(66, 0, 0), Math.PI);
    createLamp("lamp2b", new BABYLON.Vector3(66, 0, -10), Math.PI);
    createLamp("lamp3b", new BABYLON.Vector3(66, 0, 10), Math.PI);
    createLamp("lamp4b", new BABYLON.Vector3(66, 0, 20), Math.PI);
    createLamp("lamp5b", new BABYLON.Vector3(66, 0, 30), Math.PI);
    createLamp("lamp6b", new BABYLON.Vector3(66, 0, 40), Math.PI);
    createLamp("lamp7b", new BABYLON.Vector3(66, 0, 50), Math.PI);
    createLamp("lamp8b", new BABYLON.Vector3(66, 0, -20), Math.PI);
    createLamp("lamp9b", new BABYLON.Vector3(66, 0, -30), Math.PI);
    createLamp("lamp10b", new BABYLON.Vector3(66, 0, -40), Math.PI);
    createLamp("lamp11b", new BABYLON.Vector3(66, 0, -50), Math.PI);
    createLamp("lamp12b", new BABYLON.Vector3(66, 0, -60), Math.PI);
}

export const faceUV = (BABYLON, scene) => {
    const faceUV = [
        new BABYLON.Vector4(0.5, 0, 0.75, 1), // rear face
        new BABYLON.Vector4(0, 0, 0.25, 1), // front face
        new BABYLON.Vector4(0.25, 0, 0.5, 1), // right side
        new BABYLON.Vector4(0.75, 0, 1, 1)  // left side
    ]; // 设置每个面的UV坐标为整个纹理

    // 创建原始房子 - 增大尺寸
    const semi_house = BABYLON.MeshBuilder.CreateBox("semi_house", { faceUV: faceUV, wrap: true, width: 2, height: 3 }, scene);
    semi_house.position.y = 1.5;
    semi_house.rotation.y = Math.PI / 2; // 设置房子旋转
    semi_house.position.x = 1;
    semi_house.position.z = -2;

    const boxMat = new BABYLON.StandardMaterial("boxMat", scene);
    boxMat.diffuseTexture = new BABYLON.Texture("/img/cubehouse.png", scene); // 使用纹理包围房子
    semi_house.material = boxMat;
    semi_house.setEnabled(false); 

    const roof = BABYLON.MeshBuilder.CreateCylinder("roof", { diameter: 2.6, height: 1.5, tessellation: 3 });
    roof.scaling.x = 0.75;
    roof.scaling.y = 1.45;
    roof.scaling.z = 0.55;
    roof.rotation.y = Math.PI / 2;
    roof.rotation.z = Math.PI / 2;
    roof.position.y = 3.22;
    roof.position.x = 1;
    roof.position.z = -2;
    const roofMat = new BABYLON.StandardMaterial("roofMat");
    roofMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/roof.jpg", scene);
    roof.material = roofMat;
    roof.setEnabled(false);

    semi_house.addChild(roof);
    

    // 创建长方形房子
    const faceUVLong = [
        new BABYLON.Vector4(0.5, 0, 0.75, 1), // rear face
        new BABYLON.Vector4(0, 0, 0.25, 1), // front face
        new BABYLON.Vector4(0.25, 0, 0.5, 1), // right side
        new BABYLON.Vector4(0.75, 0, 1, 1)  // left side
    ]; // 设置每个面的UV坐标为整个纹理

    const long_house = BABYLON.MeshBuilder.CreateBox("long_house", { faceUV: faceUVLong, wrap: true, width: 3, height: 3 }, scene); // 宽度和高度都增大
    long_house.position.y = 1.5;
    long_house.position.x = 0; // 将长房子放置在原房子旁边

    const longHouseMat = new BABYLON.StandardMaterial("longHouseMat", scene);
    longHouseMat.diffuseTexture = new BABYLON.Texture("/img/cubehouse.png", scene); // 使用相同纹理
    long_house.material = longHouseMat;
    long_house.setEnabled(false); 

    const longRoof = BABYLON.MeshBuilder.CreateCylinder("long_roof", { diameter: 4, height: 1.5, tessellation: 3 });
    longRoof.scaling.x = 0.45;
    longRoof.scaling.y = 2.05;
    longRoof.scaling.z = 0.55;
    longRoof.rotation.z = Math.PI / 2;
    longRoof.position.y = 3.22;
    longRoof.position.x = 0; // 将屋顶放置在长房子上方
    const longRoofMat = new BABYLON.StandardMaterial("longRoofMat");
    longRoofMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/roof.jpg", scene);
    longRoof.material = longRoofMat;
    longRoof.setEnabled(false);

    long_house.addChild(longRoof);

    const places = [
        [1, Math.PI / 2, 55, -10], // 0调整位置
        [0, Math.PI / 2, 55, -20],  // 1调整位置
        [1, Math.PI / 2, 55, -30],      // 2调整位置
        [0, Math.PI / 2, 55, 10],   // 3调整位置
        [1, Math.PI / 2, 55, 20], // 4调整位置
        [0, Math.PI / 2, 55, 30],// 5调整位置
        [1, Math.PI / 2, 55, -40],  //6 调整位置

        [0, Math.PI, 0, 50],   // 7调整位置
        [1, Math.PI, 10, 50],   // 7调整位置
        [0, Math.PI, 20, 50],   // 7调整位置
        [1, Math.PI, 30, 50],   // 7调整位置
        [1, Math.PI, 40, 50],   // 7调整位置
        [1, Math.PI, 50, 50],   // 7调整位置
        [0, Math.PI, -10, 50],   // 7调整位置
        [0, Math.PI, -20, 50],   // 7调整位置
        [1, Math.PI, -30, 50],   // 7调整位置
        [1, Math.PI, -40, 50],   // 7调整位置
        [1, Math.PI, -50, 50],   // 7调整位置
 

        [1, Math.PI / -2, -55, 0], // 8调整位置
        [0, Math.PI / -2, -55, 10], // 8调整位置
        [0, Math.PI / -2, -55, 20], // 8调整位置
        [1, Math.PI / -2, -55, 30], // 8调整位置
        [0, Math.PI / -2, -55, 40], // 8调整位置
        [1, Math.PI / -2, -55, -10], // 8调整位置
        [0, Math.PI / -2, -55, -20], // 8调整位置
        [1, Math.PI / -2, -55, -30], // 8调整位置
        [1, Math.PI / -2, -55, -40], // 8调整位置
    ]; // 调整房子位置数组，使布局像乡村，有一条道路穿过

    const houses = []; // 存储房子实例
    const roofs = []; // 存储屋顶实例
    const labels = []; // 存储房子名称标签

    for (let i = 0; i < places.length; i++) {
        if (places[i][0] === 1) {
            houses[i] = semi_house.createInstance("house" + i); // 创建原始房子的实例
            roofs[i] = roof.createInstance("roof" + i); // 创建原始屋顶的实例
        } else {
            houses[i] = long_house.createInstance("house" + i); // 创建长房子的实例
            roofs[i] = longRoof.createInstance("roof" + i); // 创建长屋顶的实例
        }
        houses[i].rotation.y = places[i][1]; // 设置房子旋转
        houses[i].position.x = places[i][2]; // 设置房子位置X
        houses[i].position.z = places[i][3]; // 设置房子位置Z

        roofs[i].rotation.y = places[i][1]; // 设置屋顶旋转
        roofs[i].position.x = places[i][2]; // 设置屋顶位置X
        roofs[i].position.z = places[i][3]; // 设置屋顶位置Z
        roofs[i].position.y = houses[i].position.y + 1.72; // 设置屋顶高度

        // 创建房子名称标签
        const label = BABYLON.MeshBuilder.CreatePlane("label" + i, { size: 1 }, scene);
        label.position.x = places[i][2];
        label.position.z = places[i][3];
        label.position.y = roofs[i].position.y + 0.5; // 标签放置在屋顶上方
        label.rotation = new BABYLON.Vector3(0, 0, 0); // 标签字体立起来

        const labelMaterial = new BABYLON.StandardMaterial("labelMat" + i, scene);
        labelMaterial.diffuseTexture = new BABYLON.DynamicTexture("dynamicTexture" + i, { width: 512, height: 256 }, scene);
        labelMaterial.diffuseTexture.hasAlpha = true; // 标签面板透明
        labelMaterial.backFaceCulling = false; // 显示标签的两面

        const dynamicTexture = labelMaterial.diffuseTexture;
        dynamicTexture.drawText(
            "House " + i, 
            null, 
            100, 
            "bold 80px Arial", 
            "black", // 使用深青色字体
            "transparent" // 背景透明
        );

        label.material = labelMaterial;
        labels.push(label); // 存储标签
    }
}
export const peopleset = (BABYLON, scene) => {
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude.position = new BABYLON.Vector3(50, 0, 0);
            dude.rotationQuaternion = null;
            dude.rotation = new BABYLON.Vector3(0, 0, 0);

            const dude2 = dude.clone('dude2')
            dude2.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude2.position = new BABYLON.Vector3(50, 0, 20);
            dude2.rotationQuaternion = null;
            dude2.rotation = new BABYLON.Vector3(0, -Math.PI/2, 0);

            const dude3= dude.clone('dude3')
            dude3.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude3.position = new BABYLON.Vector3(60, 0, 10);
            dude3.rotationQuaternion = null;
            dude3.rotation = new BABYLON.Vector3(0, Math.PI, 0);
        }
    );
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude.position = new BABYLON.Vector3(51, 0, -20);
            dude.rotationQuaternion = null;
            dude.rotation = new BABYLON.Vector3(0, Math.PI / 3, 0);
        }
    );
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude.position = new BABYLON.Vector3(-50, 0, 0);
            dude.rotationQuaternion = null;
            dude.rotation = new BABYLON.Vector3(0, Math.PI, 0); // 转身180度
        }
    );
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude.position = new BABYLON.Vector3(-46, 0, 23);
            dude.rotationQuaternion = null;
            dude.rotation = new BABYLON.Vector3(0, Math.PI/3, 0); // 转身180度

            const dude3= dude.clone('dude3')
            dude3.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
            dude3.position = new BABYLON.Vector3(-60, 0, 18);
            dude3.rotationQuaternion = null;
            dude3.rotation = new BABYLON.Vector3(0, Math.PI/4, 0);
        }
    );

    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "mofeite.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(5, 5, 5);
            dude.position = new BABYLON.Vector3(45, 0, -56);
            dude.rotationQuaternion = null;
            dude.rotation = new BABYLON.Vector3(0, -Math.PI / 2, 0); // 转身90度
        }
    );
}

export const createSemicircleGate = (BABYLON, scene) => {
        // 创建半圆弧路径
        const path = [];
        const radius = 6;
        const height = 8;
        
        // 生成半圆弧的点
        for (let i = 0; i <= Math.PI; i += Math.PI / 20) {
            path.push(new BABYLON.Vector3(Math.cos(i) * radius, Math.sin(i) * radius + 2, 0));
        }
        
        // 创建管道几何体形成门框
        const gate = BABYLON.MeshBuilder.CreateTube("gate", {
            path: path,
            radius: 0.3,
            tessellation: 16
        }, scene);
        
        // 创建门柱（左右两根柱子）
        const leftPillar = BABYLON.MeshBuilder.CreateCylinder("leftPillar", {
            height: height,
            diameter: 0.8
        }, scene);
        leftPillar.position = new BABYLON.Vector3(-radius, height/2, 0);
        
        const rightPillar = BABYLON.MeshBuilder.CreateCylinder("rightPillar", {
            height: height,
            diameter: 0.8
        }, scene);
        rightPillar.position = new BABYLON.Vector3(radius, height/2, 0);
        
        // 创建门的材质
        const gateMaterial = new BABYLON.StandardMaterial("gateMaterial", scene);
        gateMaterial.diffuseColor = new BABYLON.Color3(0.6, 0.4, 0.2); // 棕色
        gateMaterial.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        
        // 应用材质
        gate.material = gateMaterial;
        leftPillar.material = gateMaterial;
        rightPillar.material = gateMaterial;
        
        // 设置大门位置
        gate.position = new BABYLON.Vector3(0, 0, -55);
        leftPillar.position.z = -55;
        rightPillar.position.z = -55;
        
        // 创建门牌
        const signBoard = BABYLON.MeshBuilder.CreateBox("signBoard", {
            width: 4,
            height: 1,
            depth: 0.2
        }, scene);
        signBoard.position = new BABYLON.Vector3(0, height + 1, -55);
        
        // 创建动态纹理用于文字
        const dynamicTexture = new BABYLON.DynamicTexture("signTexture", {width:512, height:128}, scene, false);
        dynamicTexture.hasAlpha = true;
        
        // 设置文字样式和内容
        const font = "bold 48px Arial";
        dynamicTexture.drawText("欢迎光临", null, null, font, "#000000", "#ffffff", true, true);
        
        const signMaterial = new BABYLON.StandardMaterial("signMaterial", scene);
        signMaterial.diffuseTexture = dynamicTexture;
        signMaterial.emissiveTexture = dynamicTexture;
        signBoard.material = signMaterial;
    };

export const laobanset = (BABYLON, scene) =>{
    // 创建立方体台子
    const platform = BABYLON.MeshBuilder.CreateBox("platform", {
        width: 4,
        height: 5,
        depth: 4
    }, scene);
    platform.position = new BABYLON.Vector3(0, 0.5, -40);
    
    // 为台子添加木质材质
    const platformMaterial = new BABYLON.StandardMaterial("platformMaterial", scene);
    platformMaterial.diffuseTexture = new BABYLON.Texture("/img/wood.png", scene);
    platformMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    platformMaterial.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    platform.material = platformMaterial;

    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img3/",
        "lingdao.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(0, 4.5, -40);
                dengzi.scaling = new BABYLON.Vector3(1.5, 1.5, 1.5);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI, 0);
            }
        }
    );
}

export const carset = (BABYLON, scene) => {
   BABYLON.SceneLoader.ImportMesh(
        "",
        "/img3/",
        "car.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(-50, 2.2, -50);
                dengzi.scaling = new BABYLON.Vector3(1, 1, 1);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
            }
        }
    );

    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img3/",
        "car1.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(-50, 2.5, -60);
                dengzi.scaling = new BABYLON.Vector3(1, 1, 1);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
            }
        }
    );

    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img3/",
        "car2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(-25, 1.6, -50);
                dengzi.scaling = new BABYLON.Vector3(1.5, 1.5, 1.5);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
            }
        }
    );
}

export const createScreen = (BABYLON, scene) => {
    // 创建屏幕几何体
     const screen = BABYLON.MeshBuilder.CreatePlane("screen", {
        width: 8,
        height: 6
    }, scene);
    
    // 设置屏幕位置 - 修改为新位置
    screen.position = new BABYLON.Vector3(-20, 5.1, 20); // Y坐标调整为5.1以保持相对高度
    screen.rotation.y = 0; // 让屏幕朝向观众
    
    // 创建屏幕支架 - 相应调整位置
    const support = BABYLON.MeshBuilder.CreateCylinder("support", {
        height: 8,
        diameter: 0.3
    }, scene);
    support.position = new BABYLON.Vector3(-20, 4.1, 20.5); // 支架位置相应调整
    
    // 支架材质
    const supportMaterial = new BABYLON.StandardMaterial("supportMaterial", scene);
    supportMaterial.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);
    support.material = supportMaterial;
    
    // 屏幕边框 - 相应调整位置
    const frame = BABYLON.MeshBuilder.CreateBox("frame", {
        width: 8.5,
        height: 6.5,
        depth: 0.2
    }, scene);
    frame.position = new BABYLON.Vector3(-20, 5.1, 20.2); // 边框位置相应调整
    
    const frameMaterial = new BABYLON.StandardMaterial("frameMaterial", scene);
    frameMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    frame.material = frameMaterial;
    
    // 图片列表
    const imageUrls = [
        "/music/img1.jpeg",
        "/music/img2.jpeg", 
        "/music/img3.jpeg",
        "/music/img4.jpeg",
        "/music/img5.jpeg",
        "/music/img6.jpeg",
        "/music/img7.jpeg",
        "/music/img8.jpeg",
    ];
    
    let currentImageIndex = 0;
    
    // 创建屏幕材质
    const screenMaterial = new BABYLON.StandardMaterial("screenMaterial", scene);
    screenMaterial.emissiveTexture = new BABYLON.Texture(imageUrls[0], scene);
    screenMaterial.diffuseTexture = screenMaterial.emissiveTexture;
    screenMaterial.backFaceCulling = false;
    screen.material = screenMaterial;
    
    // 轮播图片函数
    const rotateImages = () => {
        setInterval(() => {
            currentImageIndex = (currentImageIndex + 1) % imageUrls.length;
            const newTexture = new BABYLON.Texture(imageUrls[currentImageIndex], scene);
            
            // 添加淡入淡出效果
            const fadeOut = BABYLON.Animation.CreateAndStartAnimation(
                "fadeOut",
                screenMaterial,
                "alpha",
                30,
                15,
                1,
                0.3,
                BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
            );
            
            setTimeout(() => {
                screenMaterial.emissiveTexture = newTexture;
                screenMaterial.diffuseTexture = newTexture;
                
                const fadeIn = BABYLON.Animation.CreateAndStartAnimation(
                    "fadeIn",
                    screenMaterial,
                    "alpha",
                    30,
                    15,
                    0.3,
                    1,
                    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
                );
            }, 500);
            
        }, 3000); // 每3秒切换一张图片
    };
    
    // 开始轮播
    rotateImages();
    
    return { screen, support, frame };
};

export const createVideoScreen = (BABYLON, scene) => {
    // 创建视频屏幕几何体
    const videoScreen = BABYLON.MeshBuilder.CreatePlane("videoScreen", {
        width: 8,
        height: 6
    }, scene);
    
    // 设置视频屏幕位置
    videoScreen.position = new BABYLON.Vector3(20, 5.1, 20);
    videoScreen.rotation.y = 0; // 面向观众
    
    // 创建屏幕支架
    const support = BABYLON.MeshBuilder.CreateCylinder("videoSupport", {
        height: 8,
        diameter: 0.3
    }, scene);
    support.position = new BABYLON.Vector3(20, 4.1, 20.5);
    
    // 支架材质
    const supportMaterial = new BABYLON.StandardMaterial("videoSupportMaterial", scene);
    supportMaterial.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);
    support.material = supportMaterial;
    
    // 屏幕边框
    const frame = BABYLON.MeshBuilder.CreateBox("videoFrame", {
        width: 8.5,
        height: 6.5,
        depth: 0.2
    }, scene);
    frame.position = new BABYLON.Vector3(20, 5.1, 20.2); 
    
    const frameMaterial = new BABYLON.StandardMaterial("videoFrameMaterial", scene);
    frameMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    frame.material = frameMaterial;
    
    // 视频列表
    const videoUrls = [
        "/aivideo/video1.mp4",
        "/aivideo/video2.mp4",
        "/aivideo/video3.mp4",
        "/aivideo/video4.mp4",
    ];
    
    let currentVideoIndex = 0;
    let currentVideo = null;
    
    // 创建第一个视频纹理
    const createVideoTexture = (url) => {
        const videoTexture = new BABYLON.VideoTexture("videoTexture", url, scene, true, false);
        videoTexture.video.loop = false;
        videoTexture.video.muted = true; // 静音播放
        return videoTexture;
    };
    
    // 创建屏幕材质
    const screenMaterial = new BABYLON.StandardMaterial("videoScreenMaterial", scene);
    currentVideo = createVideoTexture(videoUrls[0]);
    screenMaterial.diffuseTexture = currentVideo;
    screenMaterial.emissiveTexture = currentVideo;
    screenMaterial.emissiveIntensity = 1.5; // 增强发光效果
    screenMaterial.specularColor = new BABYLON.Color3(0, 0, 0); // 移除镜面反射
    screenMaterial.ambientColor = new BABYLON.Color3(1, 1, 1); // 增强环境光反射
    screenMaterial.backFaceCulling = false;
    videoScreen.material = screenMaterial;
    
    // 播放当前视频
    const playCurrentVideo = () => {
        if (currentVideo && currentVideo.video) {
            currentVideo.video.play();
        }
    };
    
    // 切换到下一个视频
    const switchToNextVideo = () => {
        currentVideoIndex = (currentVideoIndex + 1) % videoUrls.length;
        
        // 释放当前视频资源
        if (currentVideo) {
            currentVideo.dispose();
        }
        
        // 创建新的视频纹理
        currentVideo = createVideoTexture(videoUrls[currentVideoIndex]);
        screenMaterial.diffuseTexture = currentVideo;
        screenMaterial.emissiveTexture = currentVideo;
        
        // 为新视频设置事件监听器
        if (currentVideo && currentVideo.video) {
            currentVideo.video.addEventListener('loadeddata', () => {
                setupVideoEndListener();
                playCurrentVideo();
            });
        } else {
            // 如果video对象不可用，直接尝试播放
            playCurrentVideo();
        }
    };
    
    // 监听视频结束事件
    const setupVideoEndListener = () => {
        if (currentVideo && currentVideo.video) {
            currentVideo.video.addEventListener('ended', () => {
                setTimeout(() => {
                    switchToNextVideo();
                }, 1000); // 等待1秒后切换到下一个视频
            });
        }
    };
    
    // 等待视频加载完成后设置监听器
    if (currentVideo && currentVideo.video) {
        currentVideo.video.addEventListener('loadeddata', () => {
            setupVideoEndListener();
            playCurrentVideo();
        });
    }
    
    // // 添加播放控制按钮（可选）
    // const playButton = BABYLON.MeshBuilder.CreateSphere("videoPlayButton", {
    //     diameter: 0.5
    // }, scene);
    // playButton.position = new BABYLON.Vector3(22, 1, 20);
    
    // const buttonMaterial = new BABYLON.StandardMaterial("videoButtonMaterial", scene);
    // buttonMaterial.diffuseColor = new BABYLON.Color3(0, 1, 0);
    // playButton.material = buttonMaterial;
    
    // // 添加点击事件
    // playButton.actionManager = new BABYLON.ActionManager(scene);
    // playButton.actionManager.registerAction(new BABYLON.ExecuteCodeAction(
    //     BABYLON.ActionManager.OnPickTrigger,
    //     () => {
    //         if (currentVideo && currentVideo.video) {
    //             if (currentVideo.video.paused) {
    //                 currentVideo.video.play();
    //                 console.log("视频播放");
    //             } else {
    //                 currentVideo.video.pause();
    //                 console.log("视频暂停");
    //             }
    //         }
    //     }
    // ));
    
    return { videoScreen, support, frame };
};

export const weilancreate = (BABYLON, scene) => { 
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "weilan.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const weilan = meshes[0];
                weilan.position = new BABYLON.Vector3(-70, 0, -70);
                weilan.scaling = new BABYLON.Vector3(1.5, 1.5, 1.5);
                weilan.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
                for (let i = 0; i < 15; i++) {
                    const mesh = weilan.clone('weilan' + i);
                    mesh.position = new BABYLON.Vector3(-70, 0, -70 + i * 3);
                    mesh.rotation = new BABYLON.Vector3(0, Math.PI / 2, 0);

                    const meshr = weilan.clone('weilanr' + i);
                    meshr.position = new BABYLON.Vector3(70, 0, -70 + i * 3);
                    meshr.rotation = new BABYLON.Vector3(0, Math.PI / 2, 0);
                }
                for (let i = 0; i < 18; i++) {
                    const mesh = weilan.clone('weilan' + i);
                    mesh.position = new BABYLON.Vector3(-70 + i * 3, 0, -70);
                    mesh.rotation = new BABYLON.Vector3(0, Math.PI, 0);

                    const meshr = weilan.clone('weilanr' + i);
                    meshr.position = new BABYLON.Vector3(18 + i * 3, 0, -70);
                    meshr.rotation = new BABYLON.Vector3(0, Math.PI, 0);
                }
                for (let i = 0; i < 47; i++) {
                    const mesh = weilan.clone('weilan' + i);
                    mesh.position = new BABYLON.Vector3(-70 + i * 3, 0, 70);
                    mesh.rotation = new BABYLON.Vector3(0, Math.PI, 0);
                }
                for (let i = 0; i < 18; i++) {
                    const mesh = weilan.clone('weilan' + i);
                    mesh.position = new BABYLON.Vector3(-70, 0, 70 - i * 3);
                    mesh.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);

                    const meshr = weilan.clone('weilanr' + i);
                    meshr.position = new BABYLON.Vector3(70, 0, 70 - i * 3);
                    meshr.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
                }
                // const weilan2 = weilan.clone('weilan2');
                // weilan2.position = new BABYLON.Vector3(-70, 0, -47);
                // weilan2.rotation = new BABYLON.Vector3(0, -Math.PI/2, 0);
            }
        }
    );
};