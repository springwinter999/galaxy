// 太阳系模拟脚本
class SolarSystem {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.sun = null;
        this.planets = [];
        this.orbits = [];
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createSun();
        this.createPlanets();
        this.createOrbits();
        this.setupControls();
        this.animate();
        this.addControlsPanel();
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        // 添加星空背景
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.5
        });
        
        const starsVertices = [];
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const z = (Math.random() - 0.5) * 2000;
            starsVertices.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(stars);
    }
    
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            2000
        );
        this.camera.position.set(0, 150, 300);
    }
    
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        document.getElementById('container').appendChild(this.renderer.domElement);
        
        // 窗口大小调整事件
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    createLights() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
        this.scene.add(ambientLight);
        
        // 太阳光（点光源）
        const sunLight = new THREE.PointLight(0xffffff, 2, 1000);
        sunLight.position.set(0, 0, 0);
        this.scene.add(sunLight);
    }
    
    createSun() {
        const sunGeometry = new THREE.SphereGeometry(15, 32, 32);
        const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 0.8
        });
        
        this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
        this.scene.add(this.sun);
    }
    
    createPlanets() {
        // 行星数据：名称、半径、距离、颜色、公转速度、自转速度
        const planetData = [
            { name: '水星', radius: 2, distance: 30, color: 0x8c7853, orbitSpeed: 0.04, rotationSpeed: 0.01 },
            { name: '金星', radius: 4, distance: 50, color: 0xffc649, orbitSpeed: 0.03, rotationSpeed: 0.005 },
            { name: '地球', radius: 4.2, distance: 70, color: 0x4287f5, orbitSpeed: 0.02, rotationSpeed: 0.02 },
            { name: '火星', radius: 3, distance: 90, color: 0xff6b35, orbitSpeed: 0.015, rotationSpeed: 0.018 },
            { name: '木星', radius: 8, distance: 120, color: 0xc88b3a, orbitSpeed: 0.01, rotationSpeed: 0.03 },
            { name: '土星', radius: 7, distance: 160, color: 0xfad5a5, orbitSpeed: 0.008, rotationSpeed: 0.025 },
            { name: '天王星', radius: 5, distance: 190, color: 0x4fd0e7, orbitSpeed: 0.006, rotationSpeed: 0.02 },
            { name: '海王星', radius: 4.8, distance: 220, color: 0x4166f5, orbitSpeed: 0.004, rotationSpeed: 0.015 }
        ];
        
        planetData.forEach(data => {
            const planetGeometry = new THREE.SphereGeometry(data.radius, 32, 32);
            const planetMaterial = new THREE.MeshStandardMaterial({ color: data.color });
            
            const planet = new THREE.Mesh(planetGeometry, planetMaterial);
            planet.position.x = data.distance;
            
            // 添加行星数据
            planet.userData = {
                ...data,
                angle: Math.random() * Math.PI * 2 // 随机初始角度
            };
            
            this.scene.add(planet);
            this.planets.push(planet);
        });
    }
    
    createOrbits() {
        // 创建行星轨道
        this.planets.forEach(planet => {
            const radius = planet.userData.distance;
            const orbitGeometry = new THREE.RingGeometry(radius - 0.1, radius + 0.1, 64);
            const orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0x666666,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6
        });
            
            const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
            orbit.rotation.x = Math.PI / 2;
            this.scene.add(orbit);
            this.orbits.push(orbit);
        });
    }
    
    setupControls() {
        // 轨道控制器
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 50;
        this.controls.maxDistance = 500;
    }
    
    updatePlanets() {
        // 更新行星位置和旋转
        this.planets.forEach(planet => {
            const data = planet.userData;
            
            // 公转
            data.angle += data.orbitSpeed;
            planet.position.x = Math.cos(data.angle) * data.distance;
            planet.position.z = Math.sin(data.angle) * data.distance;
            
            // 自转
            planet.rotation.y += data.rotationSpeed;
        });
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        this.updatePlanets();
        this.controls.update();
        
        this.renderer.render(this.scene, this.camera);
    }
    
    addControlsPanel() {
        // 添加控制面板
        const container = document.getElementById('container');
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'controls';
        controlsDiv.innerHTML = `
            <h3>太阳系模拟</h3>
            <p>🌞 太阳位于中心</p>
            <p>🪐 8大行星围绕太阳公转</p>
            <p>💫 鼠标拖拽：旋转视角</p>
            <p>滚轮：缩放距离</p>
            <p>右键拖拽：平移视角</p>
        `;
        container.appendChild(controlsDiv);
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.controls) {
            this.controls.dispose();
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

// 初始化太阳系模拟
window.addEventListener('DOMContentLoaded', () => {
    const solarSystem = new SolarSystem();
    
    // 窗口关闭时清理资源
    window.addEventListener('beforeunload', () => {
        solarSystem.destroy();
    });
});