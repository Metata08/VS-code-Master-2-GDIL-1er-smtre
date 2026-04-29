// Composants de visualisation pour l'application de clustering
class VisualizationManager {
    constructor() {
        this.scene3D = null;
        this.camera3D = null;
        this.renderer3D = null;
        this.points3D = [];
        this.charts = {};
        this.animationId = null;
    }

    // Initialisation de la scène 3D Three.js
    init3DVisualization(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Scène
        this.scene3D = new THREE.Scene();
        this.scene3D.background = new THREE.Color(0xf7fafc);

        // Camera
        this.camera3D = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera3D.position.set(80, 80, 80);
        this.camera3D.lookAt(0, 0, 0);

        // Renderer
        this.renderer3D = new THREE.WebGLRenderer({ antialias: true });
        this.renderer3D.setSize(container.clientWidth, container.clientHeight);
        this.renderer3D.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer3D.domElement);

        // Éclairage
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene3D.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
        directionalLight.position.set(100, 100, 50);
        this.scene3D.add(directionalLight);

        // Ajouter les axes de référence
        this.addAxesHelper();
        
        // Ajouter les points de données
        this.addDataPoints();

        // Contrôles de rotation
        this.setupControls();

        // Démarrer l'animation
        this.animate();

        // Gestion du redimensionnement
        window.addEventListener('resize', () => this.handleResize(containerId));
    }

    addAxesHelper() {
        // Axes helper
        const axesHelper = new THREE.AxesHelper(60);
        this.scene3D.add(axesHelper);

        // Labels des axes
        const loader = new THREE.FontLoader();
        
        // Créer des sphères colorées pour représenter les axes
        const xSphere = new THREE.Mesh(
            new THREE.SphereGeometry(2, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        xSphere.position.set(65, 0, 0);
        this.scene3D.add(xSphere);

        const ySphere = new THREE.Mesh(
            new THREE.SphereGeometry(2, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x00ff00 })
        );
        ySphere.position.set(0, 65, 0);
        this.scene3D.add(ySphere);

        const zSphere = new THREE.Mesh(
            new THREE.SphereGeometry(2, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x0000ff })
        );
        zSphere.position.set(0, 0, 65);
        this.scene3D.add(zSphere);
    }

    addDataPoints() {
        // Effacer les points existants
        this.points3D.forEach(point => {
            this.scene3D.remove(point);
        });
        this.points3D = [];

        // Ajouter les points pour chaque client
        dataManager.getCustomers().forEach(customer => {
            const geometry = new THREE.SphereGeometry(0.8, 12, 12);
            const material = new THREE.MeshLambertMaterial({
                color: dataManager.getClusterColor(customer.clusterId),
                transparent: true,
                opacity: 0.8
            });

            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.set(customer.x || 0, customer.y || 0, customer.z || 0);
            sphere.userData = customer; // Stocker les données du client
            
            this.scene3D.add(sphere);
            this.points3D.push(sphere);
        });
    }

    setupControls() {
        let isMouseDown = false;
        let mouseX = 0;
        let mouseY = 0;

        this.renderer3D.domElement.addEventListener('mousedown', (event) => {
            isMouseDown = true;
            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        this.renderer3D.domElement.addEventListener('mousemove', (event) => {
            if (!isMouseDown) return;

            const deltaX = event.clientX - mouseX;
            const deltaY = event.clientY - mouseY;

            // Rotation de la caméra
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(this.camera3D.position);
            spherical.theta -= deltaX * 0.01;
            spherical.phi += deltaY * 0.01;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

            this.camera3D.position.setFromSpherical(spherical);
            this.camera3D.lookAt(0, 0, 0);

            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        this.renderer3D.domElement.addEventListener('mouseup', () => {
            isMouseDown = false;
        });

        // Zoom avec la molette
        this.renderer3D.domElement.addEventListener('wheel', (event) => {
            const scale = event.deltaY > 0 ? 1.1 : 0.9;
            this.camera3D.position.multiplyScalar(scale);
            this.camera3D.position.clampLength(20, 200);
        });

        // Clic sur les points
        this.renderer3D.domElement.addEventListener('click', (event) => {
            this.handlePointClick(event);
        });
    }

    handlePointClick(event) {
        const mouse = new THREE.Vector2();
        const rect = this.renderer3D.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera3D);

        const intersects = raycaster.intersectObjects(this.points3D);
        if (intersects.length > 0) {
            const customer = intersects[0].object.userData;
            this.showCustomerDetails(customer);
        }
    }

    showCustomerDetails(customer) {
        // Créer ou mettre à jour une info-bulle
        let tooltip = document.getElementById('customer-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'customer-tooltip';
            tooltip.className = 'fixed bg-white p-4 rounded-lg shadow-lg border z-50 max-w-xs';
            document.body.appendChild(tooltip);
        }

        // Construire le contenu dynamiquement selon les données disponibles
        let content = `<h3 class="font-bold text-lg mb-2">${customer.name || `Observation ${customer.id}`}</h3>`;
        content += '<div class="space-y-1 text-sm">';
        
        // Ajouter les informations disponibles
        if (customer.age) {
            content += `<p><span class="font-semibold">Âge:</span> ${customer.age} ans</p>`;
        }
        if (customer.income) {
            content += `<p><span class="font-semibold">Revenu:</span> ${customer.income.toLocaleString()} €</p>`;
        }
        if (customer.loyaltyScore) {
            content += `<p><span class="font-semibold">Fidélité:</span> ${customer.loyaltyScore}/100</p>`;
        }
        if (customer.totalSpent) {
            content += `<p><span class="font-semibold">Dépensé:</span> ${customer.totalSpent.toLocaleString()} €</p>`;
        }
        if (customer.segment) {
            content += `<p><span class="font-semibold">Cluster:</span> ${customer.segment}</p>`;
        } else {
            content += `<p><span class="font-semibold">Cluster:</span> Cluster ${customer.clusterId + 1}</p>`;
        }
        if (customer.preferredCategory) {
            content += `<p><span class="font-semibold">Catégorie:</span> ${customer.preferredCategory}</p>`;
        }
        
        // Ajouter les colonnes personnalisées
        const selectedColumns = dataManager.getSelectedColumns();
        selectedColumns.forEach(col => {
            if (customer[col] && !['id', 'name', 'age', 'income', 'loyaltyScore', 'totalSpent', 'segment', 'preferredCategory', 'clusterId', 'x', 'y', 'z'].includes(col)) {
                content += `<p><span class="font-semibold">${col}:</span> ${customer[col]}</p>`;
            }
        });
        
        content += '</div>';
        
        tooltip.innerHTML = content;

        tooltip.style.left = '50%';
        tooltip.style.top = '50%';
        tooltip.style.transform = 'translate(-50%, -50%)';
        tooltip.style.display = 'block';

        // Masager après 5 secondes
        setTimeout(() => {
            tooltip.style.display = 'none';
        }, 5000);
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Animation douce des points
        this.points3D.forEach((point, index) => {
            point.rotation.x += 0.01;
            point.rotation.y += 0.01;
        });

        this.renderer3D.render(this.scene3D, this.camera3D);
    }

    handleResize(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        this.camera3D.aspect = container.clientWidth / container.clientHeight;
        this.camera3D.updateProjectionMatrix();
        this.renderer3D.setSize(container.clientWidth, container.clientHeight);
    }

    // Méthodes pour les graphiques ECharts
    createBarChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const chart = echarts.init(container);
        
        const defaultOptions = {
            title: {
                text: options.title || 'Graphique à barres',
                textStyle: { color: '#2d3748', fontSize: 16, fontWeight: 'bold' }
            },
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                textStyle: { color: '#2d3748' }
            },
            xAxis: {
                type: 'category',
                data: data.categories,
                axisLine: { lineStyle: { color: '#cbd5e0' } },
                axisLabel: { color: '#4a5568' }
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: '#cbd5e0' } },
                axisLabel: { color: '#4a5568' },
                splitLine: { lineStyle: { color: '#e2e8f0' } }
            },
            series: [{
                data: data.values,
                type: 'bar',
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#3182ce' },
                        { offset: 1, color: '#2c5282' }
                    ])
                },
                emphasis: {
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#4299e1' },
                            { offset: 1, color: '#3182ce' }
                        ])
                    }
                }
            }]
        };

        chart.setOption({ ...defaultOptions, ...options.echartOptions });
        this.charts[containerId] = chart;

        // Animation d'entrée
        anime({
            targets: container,
            opacity: [0, 1],
            scale: [0.8, 1],
            duration: 800,
            easing: 'easeOutCubic'
        });

        return chart;
    }

    createPieChart(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const chart = echarts.init(container);
        
        const defaultOptions = {
            title: {
                text: options.title || 'Répartition par cluster',
                textStyle: { color: '#2d3748', fontSize: 16, fontWeight: 'bold' },
                left: 'center'
            },
            tooltip: {
                trigger: 'item',
                formatter: '{a} <br/>{b}: {c} ({d}%)',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                textStyle: { color: '#2d3748' }
            },
            legend: {
                orient: 'vertical',
                left: 'left',
                textStyle: { color: '#4a5568' }
            },
            series: [{
                name: options.seriesName || 'Données',
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['60%', '50%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: '18',
                        fontWeight: 'bold'
                    },
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                },
                labelLine: {
                    show: false
                },
                data: data
            }]
        };

        chart.setOption({ ...defaultOptions, ...options.echartOptions });
        this.charts[containerId] = chart;

        // Animation d'entrée
        anime({
            targets: container,
            opacity: [0, 1],
            rotate: [0, 360],
            duration: 1000,
            easing: 'easeOutCubic'
        });

        return chart;
    }

    createScatterPlot(containerId, data, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const chart = echarts.init(container);
        
        const defaultOptions = {
            title: {
                text: options.title || 'Nuage de points',
                textStyle: { color: '#2d3748', fontSize: 16, fontWeight: 'bold' }
            },
            tooltip: {
                trigger: 'item',
                formatter: function(params) {
                    return `${params.data[3]}<br/>
                            Âge: ${params.data[0]} ans<br/>
                            Revenu: ${params.data[1].toLocaleString()} €<br/>
                            Score: ${params.data[2]}/100`;
                },
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                textStyle: { color: '#2d3748' }
            },
            xAxis: {
                type: 'value',
                name: options.xAxisName || 'Âge',
                nameTextStyle: { color: '#4a5568' },
                axisLine: { lineStyle: { color: '#cbd5e0' } },
                axisLabel: { color: '#4a5568' },
                splitLine: { lineStyle: { color: '#e2e8f0' } }
            },
            yAxis: {
                type: 'value',
                name: options.yAxisName || 'Revenu',
                nameTextStyle: { color: '#4a5568' },
                axisLine: { lineStyle: { color: '#cbd5e0' } },
                axisLabel: { color: '#4a5568' },
                splitLine: { lineStyle: { color: '#e2e8f0' } }
            },
            series: data.series
        };

        chart.setOption({ ...defaultOptions, ...options.echartOptions });
        this.charts[containerId] = chart;

        // Animation d'entrée
        anime({
            targets: container,
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 800,
            easing: 'easeOutCubic'
        });

        return chart;
    }

    // Méthodes utilitaires
    resizeAllCharts() {
        Object.values(this.charts).forEach(chart => {
            chart.resize();
        });
    }

    disposeChart(containerId) {
        if (this.charts[containerId]) {
            this.charts[containerId].dispose();
            delete this.charts[containerId];
        }
    }

    disposeAllCharts() {
        Object.keys(this.charts).forEach(containerId => {
            this.disposeChart(containerId);
        });
    }

    // Arrêter l'animation 3D
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    // Mettre à jour les points 3D avec de nouvelles données
    update3DPoints(customers) {
        this.addDataPoints();
    }

    // Mettre en surbrillance un cluster spécifique
    highlightCluster(clusterId) {
        this.points3D.forEach(point => {
            const customer = point.userData;
            if (customer.clusterId === clusterId) {
                point.material.emissive.setHex(0x444444);
                point.scale.set(1.5, 1.5, 1.5);
            } else {
                point.material.emissive.setHex(0x000000);
                point.scale.set(1, 1, 1);
                point.material.opacity = 0.3;
            }
        });
    }

    // Réinitialiser la surbrillance
    resetHighlight() {
        this.points3D.forEach(point => {
            point.material.emissive.setHex(0x000000);
            point.scale.set(1, 1, 1);
            point.material.opacity = 0.8;
        });
    }
}

// Instance globale du gestionnaire de visualisation
const vizManager = new VisualizationManager();