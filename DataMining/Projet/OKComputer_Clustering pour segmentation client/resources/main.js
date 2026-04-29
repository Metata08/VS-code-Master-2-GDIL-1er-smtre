// Application principale de clustering client
class CustomerClusteringApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.filters = {
            clusterId: null,
            minAge: null,
            maxAge: null,
            minIncome: null,
            maxIncome: null,
            minLoyalty: null,
            maxLoyalty: null
        };
        this.selectedClusters = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeCurrentPage();
        this.setupAnimations();
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]')) {
                e.preventDefault();
                const page = e.target.getAttribute('data-page');
                this.navigateToPage(page);
            }
        });

        // Filtres
        document.addEventListener('change', (e) => {
            if (e.target.matches('[data-filter]')) {
                this.updateFilter(e.target);
            }
        });

        // Recherche
        document.addEventListener('input', (e) => {
            if (e.target.matches('[data-search]')) {
                this.performSearch(e.target.value);
            }
        });

        // Boutons d'action
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action]')) {
                this.handleAction(e.target);
            }
        });

        // Sélection de clusters
        document.addEventListener('change', (e) => {
            if (e.target.matches('[data-cluster-select]')) {
                this.updateClusterSelection(e.target);
            }
        });
    }

    navigateToPage(page) {
        // Animation de transition
        anime({
            targets: 'main',
            opacity: [1, 0],
            translateY: [0, -20],
            duration: 300,
            easing: 'easeInCubic',
            complete: () => {
                window.location.href = `${page}.html`;
            }
        });
    }

    initializeCurrentPage() {
        const currentPage = this.getCurrentPageName();
        
        switch (currentPage) {
            case 'index':
                this.initDashboard();
                break;
            case 'analysis':
                this.initAnalysis();
                break;
            case 'settings':
                this.initSettings();
                break;
        }
    }

    getCurrentPageName() {
        const path = window.location.pathname;
        const page = path.split('/').pop().replace('.html', '');
        return page || 'index';
    }

    initDashboard() {
        // Initialiser la visualisation 3D
        setTimeout(() => {
            vizManager.init3DVisualization('visualization3d');
        }, 100);

        // Créer les graphiques
        setTimeout(() => {
            this.createDashboardCharts();
        }, 200);

        // Afficher les statistiques
        this.displayGlobalStats();

        // Créer le tableau des segments
        this.createSegmentsTable();

        // Animer l'entrée des éléments
        this.animateDashboardElements();
        
        // Afficher un message si des données importées sont utilisées
        if (dataManager.isImportedData()) {
            showNotification('Analyse basée sur vos données importées', 'info');
        }
    }

    createDashboardCharts() {
        const chartData = dataManager.getChartData();
        
        // Graphique de répartition par cluster
        vizManager.createPieChart('cluster-distribution', chartData.clusterData, {
            title: 'Répartition des clients par cluster',
            seriesName: 'Clients'
        });

        // Graphique des dépenses moyennes par cluster
        vizManager.createBarChart('cluster-spending', chartData.spendData, {
            title: 'Dépenses moyennes par cluster'
        });

        // Nuage de points - adapter selon les données disponibles
        const scatterData = dataManager.getScatterData();
        const numericColumns = dataManager.getColumns().filter(col => col.type === 'number');
        
        let xAxisName = 'Âge (années)';
        let yAxisName = 'Revenu (€)';
        
        if (dataManager.isImportedData() && numericColumns.length >= 2) {
            xAxisName = numericColumns[0].name;
            yAxisName = numericColumns[1].name;
        }
        
        vizManager.createScatterPlot('age-income-scatter', scatterData, {
            title: 'Relation entre variables par cluster',
            xAxisName: xAxisName,
            yAxisName: yAxisName
        });
    }

    prepareScatterData() {
        const series = dataGenerator.clusters.map(cluster => ({
            name: cluster.name,
            type: 'scatter',
            data: cluster.customers.map(customer => [
                customer.age,
                customer.income,
                customer.loyaltyScore,
                customer.name
            ]),
            itemStyle: {
                color: cluster.color,
                opacity: 0.7
            },
            symbolSize: function(data) {
                return Math.max(data[2] / 10, 5); // Taille basée sur le score de fidélité
            }
        }));

        return { series };
    }

    displayGlobalStats() {
        const stats = dataManager.getGlobalStats();
        
        // Animer les compteurs
        this.animateCounter('total-customers', stats.totalCustomers);
        this.animateCounter('total-spent', stats.totalSpent, '€');
        this.animateCounter('avg-age', stats.avgAge, ' ans');
        this.animateCounter('avg-income', stats.avgIncome, '€');
        this.animateCounter('cluster-count', stats.clusterCount);
    }

    animateCounter(elementId, targetValue, suffix = '') {
        const element = document.getElementById(elementId);
        if (!element) return;

        const startValue = 0;
        const duration = 2000;

        anime({
            targets: { value: startValue },
            value: targetValue,
            duration: duration,
            easing: 'easeOutCubic',
            update: function(anim) {
                const currentValue = Math.round(anim.animatables[0].target.value);
                element.textContent = currentValue.toLocaleString() + suffix;
            }
        });
    }

    createSegmentsTable() {
        const tableBody = document.getElementById('segments-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = '';
        
        dataManager.getClusters().forEach(cluster => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50 transition-colors cursor-pointer';
            row.setAttribute('data-cluster-id', cluster.id);
            
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="w-4 h-4 rounded-full mr-3" style="background-color: ${cluster.color}"></div>
                        <span class="font-medium text-gray-900">${cluster.name}</span>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.count} clients</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgAge || 0} ans</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${(cluster.avgIncome || 0).toLocaleString()} €</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgLoyalty || 0}/100</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${(cluster.totalSpent || 0).toLocaleString()} €</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <button class="text-blue-600 hover:text-blue-900 font-medium" data-action="view-cluster" data-cluster-id="${cluster.id}">
                        Voir détails
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);

            // Ajouter l'événement de survol
            row.addEventListener('mouseenter', () => {
                vizManager.highlightCluster(cluster.id);
            });

            row.addEventListener('mouseleave', () => {
                vizManager.resetHighlight();
            });
        });
    }

    animateDashboardElements() {
        // Animation d'entrée des cartes de statistiques
        anime({
            targets: '.stat-card',
            opacity: [0, 1],
            translateY: [30, 0],
            delay: anime.stagger(100),
            duration: 600,
            easing: 'easeOutCubic'
        });

        // Animation d'entrée des graphiques
        anime({
            targets: '.chart-container',
            opacity: [0, 1],
            scale: [0.9, 1],
            delay: anime.stagger(200, {start: 300}),
            duration: 800,
            easing: 'easeOutCubic'
        });

        // Animation d'entrée du tableau
        anime({
            targets: '#segments-table',
            opacity: [0, 1],
            translateY: [20, 0],
            delay: 800,
            duration: 600,
            easing: 'easeOutCubic'
        });
    }

    initAnalysis() {
        // Créer les sélecteurs de clusters
        this.createClusterSelectors();
        
        // Initialiser les graphiques de comparaison
        setTimeout(() => {
            this.createComparisonCharts();
        }, 100);

        // Animer les éléments
        this.animateAnalysisElements();
    }

    createClusterSelectors() {
        const container = document.getElementById('cluster-selectors');
        if (!container) return;

        container.innerHTML = '';
        
        dataGenerator.clusters.forEach(cluster => {
            const selector = document.createElement('div');
            selector.className = 'flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors';
            
            selector.innerHTML = `
                <input type="checkbox" 
                       id="cluster-${cluster.id}" 
                       data-cluster-select 
                       data-cluster-id="${cluster.id}" 
                       class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500">
                <div class="w-4 h-4 rounded-full" style="background-color: ${cluster.color}"></div>
                <label for="cluster-${cluster.id}" class="flex-1 cursor-pointer">
                    <div class="font-medium text-gray-900">${cluster.name}</div>
                    <div class="text-sm text-gray-500">${cluster.count} clients</div>
                </label>
            `;
            
            container.appendChild(selector);
        });
    }

    createComparisonCharts() {
        // Graphique de comparaison des caractéristiques
        this.updateComparisonCharts();
    }

    updateComparisonCharts() {
        const selectedClusters = this.getSelectedClusters();
        
        if (selectedClusters.length === 0) {
            // Afficher tous les clusters par défaut
            selectedClusters.push(...dataManager.getClusters().map(c => c.id));
        }

        // Graphique radar des caractéristiques
        this.createRadarChart(selectedClusters);
        
        // Graphique de comparaison des dépenses
        this.createSpendingComparisonChart(selectedClusters);
        
        // Tableau comparatif
        this.createComparisonTable(selectedClusters);
    }

    getSelectedClusters() {
        const checkboxes = document.querySelectorAll('[data-cluster-select]:checked');
        return Array.from(checkboxes).map(cb => parseInt(cb.getAttribute('data-cluster-id')));
    }

    createRadarChart(clusterIds) {
        const container = document.getElementById('radar-chart');
        if (!container) return;

        const clusters = clusterIds.map(id => dataManager.getClusterById(id)).filter(Boolean);
        
        const indicator = [
            { name: 'Âge moyen', max: 60 },
            { name: 'Revenu moyen', max: 150000 },
            { name: 'Score fidélité', max: 100 },
            { name: 'Dépenses moyennes', max: 15000 },
            { name: 'Fréquence achat', max: 50 }
        ];

        const series = clusters.map(cluster => ({
            name: cluster.name,
            value: [
                cluster.avgAge,
                cluster.avgIncome,
                cluster.avgLoyalty,
                cluster.avgSpent,
                cluster.customers.reduce((sum, c) => sum + c.purchaseFrequency, 0) / cluster.count
            ]
        }));

        const chart = echarts.init(container);
        chart.setOption({
            title: {
                text: 'Comparaison des caractéristiques',
                textStyle: { color: '#2d3748', fontSize: 16, fontWeight: 'bold' }
            },
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                textStyle: { color: '#2d3748' }
            },
            radar: {
                indicator: indicator,
                axisName: {
                    color: '#4a5568'
                },
                splitLine: {
                    lineStyle: { color: '#e2e8f0' }
                },
                splitArea: {
                    show: true,
                    areaStyle: {
                        color: ['rgba(114, 172, 209, 0.1)', 'rgba(114, 172, 209, 0.05)']
                    }
                }
            },
            series: [{
                type: 'radar',
                data: series.map((s, index) => ({
                    ...s,
                    itemStyle: { color: clusters[index].color },
                    areaStyle: { opacity: 0.2 }
                }))
            }]
        });

        vizManager.charts['radar-chart'] = chart;
    }

    createSpendingComparisonChart(clusterIds) {
        const container = document.getElementById('spending-comparison');
        if (!container) return;

        const clusters = clusterIds.map(id => dataManager.getClusterById(id)).filter(Boolean);
        
        const data = {
            categories: clusters.map(c => c.name),
            values: clusters.map(c => c.avgSpent)
        };

        vizManager.createBarChart('spending-comparison', data, {
            title: 'Dépenses moyennes par cluster',
            echartOptions: {
                series: [{
                    itemStyle: {
                        color: function(params) {
                            return clusters[params.dataIndex].color;
                        }
                    }
                }]
            }
        });
    }

    createComparisonTable(clusterIds) {
        const container = document.getElementById('comparison-table');
        if (!container) return;

        const clusters = clusterIds.map(id => dataManager.getClusterById(id)).filter(Boolean);
        
        const table = document.createElement('table');
        table.className = 'min-w-full divide-y divide-gray-200';
        
        // En-tête
        const thead = document.createElement('thead');
        thead.className = 'bg-gray-50';
        thead.innerHTML = `
            <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cluster</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clients</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Âge moyen</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenu moyen</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fidélité</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dépenses totales</th>
            </tr>
        `;
        table.appendChild(thead);

        // Corps
        const tbody = document.createElement('tbody');
        tbody.className = 'bg-white divide-y divide-gray-200';
        
        clusters.forEach(cluster => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="w-4 h-4 rounded-full mr-3" style="background-color: ${cluster.color}"></div>
                        <span class="font-medium text-gray-900">${cluster.name}</span>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.count}</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgAge} ans</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgIncome.toLocaleString()} €</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgLoyalty}/100</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.totalSpent.toLocaleString()} €</td>
            `;
            tbody.appendChild(row);
        });
        
        table.appendChild(tbody);
        
        container.innerHTML = '';
        container.appendChild(table);
    }

    animateAnalysisElements() {
        anime({
            targets: '.analysis-section',
            opacity: [0, 1],
            translateY: [30, 0],
            delay: anime.stagger(200),
            duration: 600,
            easing: 'easeOutCubic'
        });
    }

    initSettings() {
        // Initialiser les contrôles de paramètres
        this.setupSettingsControls();
        
        // Animer les éléments
        this.animateSettingsElements();
    }

    setupSettingsControls() {
        // Configuration K-means
        const kMeansSlider = document.getElementById('k-means-k');
        const kMeansValue = document.getElementById('k-means-value');
        
        if (kMeansSlider && kMeansValue) {
            kMeansSlider.addEventListener('input', (e) => {
                kMeansValue.textContent = e.target.value;
            });
        }

        // Bouton de recalculer
        const recalculateBtn = document.getElementById('recalculate-clusters');
        if (recalculateBtn) {
            recalculateBtn.addEventListener('click', () => {
                this.recalculateClusters();
            });
        }
        
        // Zone d'import CSV dans les paramètres
        const settingsCSVZone = document.getElementById('settings-csv-zone');
        const settingsFileInput = document.getElementById('file-input');
        
        if (settingsCSVZone) {
            settingsCSVZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                settingsCSVZone.classList.add('border-blue-400', 'bg-blue-50');
            });
            
            settingsCSVZone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                settingsCSVZone.classList.remove('border-blue-400', 'bg-blue-50');
            });
            
            settingsCSVZone.addEventListener('drop', (e) => {
                e.preventDefault();
                settingsCSVZone.classList.remove('border-blue-400', 'bg-blue-50');
                
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    handleCSVFile(files[0]);
                }
            });
            
            settingsCSVZone.addEventListener('click', () => {
                if (settingsFileInput) {
                    settingsFileInput.click();
                }
            });
        }
        
        if (settingsFileInput) {
            settingsFileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    handleCSVFile(e.target.files[0]);
                }
            });
        }
    }

    recalculateClusters() {
        // Afficher un message de chargement
        const loadingMsg = document.createElement('div');
        loadingMsg.id = 'loading-message';
        loadingMsg.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        loadingMsg.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-lg text-center">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p class="text-lg font-medium">Recalcul des clusters...</p>
            </div>
        `;
        document.body.appendChild(loadingMsg);

        // Simuler le recalcul
        setTimeout(() => {
            // Recharger la page pour afficher les nouveaux résultats
            window.location.reload();
        }, 2000);
    }

    animateSettingsElements() {
        anime({
            targets: '.settings-section',
            opacity: [0, 1],
            translateX: [-30, 0],
            delay: anime.stagger(150),
            duration: 600,
            easing: 'easeOutCubic'
        });
    }

    updateFilter(input) {
        const filterType = input.getAttribute('data-filter');
        const value = input.value;

        switch (filterType) {
            case 'cluster':
                this.filters.clusterId = value ? parseInt(value) : null;
                break;
            case 'min-age':
                this.filters.minAge = value ? parseInt(value) : null;
                break;
            case 'max-age':
                this.filters.maxAge = value ? parseInt(value) : null;
                break;
            case 'min-income':
                this.filters.minIncome = value ? parseInt(value) : null;
                break;
            case 'max-income':
                this.filters.maxIncome = value ? parseInt(value) : null;
                break;
            case 'min-loyalty':
                this.filters.minLoyalty = value ? parseInt(value) : null;
                break;
            case 'max-loyalty':
                this.filters.maxLoyalty = value ? parseInt(value) : null;
                break;
        }

        this.applyFilters();
    }

    applyFilters() {
        const filteredCustomers = dataManager.filterCustomers(this.filters);
        
        // Mettre à jour le tableau des segments
        this.updateFilteredTable(filteredCustomers);
        
        // Mettre à jour la visualisation 3D
        vizManager.update3DPoints(filteredCustomers);
    }

    updateFilteredTable(customers) {
        const tableBody = document.getElementById('segments-table-body');
        if (!tableBody) return;

        // Regrouper par cluster
        const clusterGroups = {};
        customers.forEach(customer => {
            if (!clusterGroups[customer.clusterId]) {
                clusterGroups[customer.clusterId] = [];
            }
            clusterGroups[customer.clusterId].push(customer);
        });

        // Recalculer les statistiques pour les clusters filtrés
        const filteredClusters = Object.keys(clusterGroups).map(clusterId => {
            const clusterCustomers = clusterGroups[clusterId];
            const cluster = dataGenerator.getClusterById(parseInt(clusterId));
            
            return {
                ...cluster,
                count: clusterCustomers.length,
                avgAge: Math.round(clusterCustomers.reduce((sum, c) => sum + c.age, 0) / clusterCustomers.length),
                avgIncome: Math.round(clusterCustomers.reduce((sum, c) => sum + c.income, 0) / clusterCustomers.length),
                avgLoyalty: Math.round(clusterCustomers.reduce((sum, c) => sum + c.loyaltyScore, 0) / clusterCustomers.length),
                totalSpent: clusterCustomers.reduce((sum, c) => sum + c.totalSpent, 0),
                customers: clusterCustomers
            };
        });

        // Mettre à jour le tableau
        tableBody.innerHTML = '';
        filteredClusters.forEach(cluster => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50 transition-colors cursor-pointer';
            row.setAttribute('data-cluster-id', cluster.id);
            
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="w-4 h-4 rounded-full mr-3" style="background-color: ${cluster.color}"></div>
                        <span class="font-medium text-gray-900">${cluster.name}</span>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.count} clients</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgAge} ans</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgIncome.toLocaleString()} €</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.avgLoyalty}/100</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-500">${cluster.totalSpent.toLocaleString()} €</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <button class="text-blue-600 hover:text-blue-900 font-medium" data-action="view-cluster" data-cluster-id="${cluster.id}">
                        Voir détails
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }

    performSearch(query) {
        if (!query.trim()) {
            this.createSegmentsTable();
            return;
        }

        const searchResults = dataManager.searchCustomers(query);
        this.updateFilteredTable(searchResults);
    }

    updateClusterSelection(checkbox) {
        const clusterId = parseInt(checkbox.getAttribute('data-cluster-id'));
        
        if (checkbox.checked) {
            if (!this.selectedClusters.includes(clusterId)) {
                this.selectedClusters.push(clusterId);
            }
        } else {
            this.selectedClusters = this.selectedClusters.filter(id => id !== clusterId);
        }

        // Mettre à jour les graphiques de comparaison
        if (this.getCurrentPageName() === 'analysis') {
            this.updateComparisonCharts();
        }
    }

    handleAction(button) {
        const action = button.getAttribute('data-action');
        
        switch (action) {
            case 'view-cluster':
                const clusterId = button.getAttribute('data-cluster-id');
                this.showClusterDetails(clusterId);
                break;
            case 'export-data':
                this.exportData();
                break;
            case 'reset-filters':
                this.resetFilters();
                break;
            case 'recalculate-clusters':
                this.recalculateClusters();
                break;
        }
    }

    showClusterDetails(clusterId) {
        const cluster = dataManager.getClusterById(parseInt(clusterId));
        if (!cluster) return;

        // Créer une modal avec les détails du cluster
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold text-gray-900">${cluster.name}</h2>
                    <button class="text-gray-500 hover:text-gray-700" onclick="this.closest('.fixed').remove()">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h3 class="font-semibold text-gray-700 mb-2">Statistiques générales</h3>
                        <p class="text-sm text-gray-600">Nombre de clients: ${cluster.count}</p>
                        <p class="text-sm text-gray-600">Âge moyen: ${cluster.avgAge} ans</p>
                        <p class="text-sm text-gray-600">Revenu moyen: ${cluster.avgIncome.toLocaleString()} €</p>
                        <p class="text-sm text-gray-600">Score de fidélité: ${cluster.avgLoyalty}/100</p>
                    </div>
                    
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h3 class="font-semibold text-gray-700 mb-2">Informations économiques</h3>
                        <p class="text-sm text-gray-600">Dépenses moyennes: ${cluster.avgSpent.toLocaleString()} €</p>
                        <p class="text-sm text-gray-600">Dépenses totales: ${cluster.totalSpent.toLocaleString()} €</p>
                        <p class="text-sm text-gray-600">Part du chiffre d'affaires: ${Math.round(cluster.totalSpent / dataGenerator.getGlobalStats().totalSpent * 100)}%</p>
                    </div>
                </div>
                
                <div class="mb-4">
                    <h3 class="font-semibold text-gray-700 mb-2">Recommandations</h3>
                    <div class="bg-blue-50 p-4 rounded-lg">
                        <p class="text-sm text-blue-800">${this.generateRecommendations(cluster)}</p>
                    </div>
                </div>
                
                <div class="flex justify-end space-x-3">
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" onclick="alert('Fonctionnalité à implémenter')">
                        Exporter les données
                    </button>
                    <button class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors" onclick="this.closest('.fixed').remove()">
                        Fermer
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Animation d'entrée
        anime({
            targets: modal.querySelector('.bg-white'),
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutCubic'
        });
    }

    generateRecommendations(cluster) {
        const recommendations = [];
        
        if (cluster.avgLoyalty > 80) {
            recommendations.push("Ce segment montre une excellente fidélité. Maintenez les programmes de récompense actuels.");
        } else if (cluster.avgLoyalty < 50) {
            recommendations.push("La fidélité est faible dans ce segment. Envisagez des programmes de fidélisation ciblés.");
        }
        
        if (cluster.avgSpent > 8000) {
            recommendations.push("Segment à haute valeur. Proposez des produits premium et des services exclusifs.");
        } else if (cluster.avgSpent < 2000) {
            recommendations.push("Potentiel de croissance des dépenses. Proposez des promotions incitatives.");
        }
        
        if (cluster.avgAge < 30) {
            recommendations.push("Segment jeune. Utilisez les réseaux sociaux et le marketing digital.");
        } else if (cluster.avgAge > 50) {
            recommendations.push("Segment mature. Privilégiez le service client personnalisé.");
        }
        
        return recommendations.join(' ') || "Analyse en cours pour générer des recommandations personnalisées.";
    }

    exportData() {
        // Créer un CSV avec les données
        const csvContent = this.generateCSV();
        
        // Télécharger le fichier
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'customers_data.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    generateCSV() {
        // Utiliser la méthode du dataManager pour exporter les données
        dataManager.exportData('csv');
    }

    resetFilters() {
        this.filters = {
            clusterId: null,
            minAge: null,
            maxAge: null,
            minIncome: null,
            maxIncome: null,
            minLoyalty: null,
            maxLoyalty: null
        };
        
        // Réinitialiser les champs de formulaire
        document.querySelectorAll('[data-filter]').forEach(input => {
            input.value = '';
        });
        
        // Réappliquer les filtres (qui sont maintenant vides)
        this.applyFilters();
    }
    
    refreshDisplay() {
        // Rafraîchir tous les éléments de l'interface
        this.displayGlobalStats();
        this.createSegmentsTable();
        
        // Mettre à jour les graphiques
        if (window.vizManager) {
            // Recréer les graphiques avec les nouvelles données
            setTimeout(() => {
                this.createDashboardCharts();
                vizManager.update3DPoints(dataGenerator.customers);
            }, 100);
        }
    }

    setupAnimations() {
        // Animation du header au scroll
        window.addEventListener('scroll', () => {
            const header = document.querySelector('header');
            if (window.scrollY > 50) {
                header.classList.add('shadow-lg');
            } else {
                header.classList.remove('shadow-lg');
            }
        });

        // Animation des éléments au scroll
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');
                }
            });
        }, observerOptions);

        // Observer tous les éléments avec la classe animate-on-scroll
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }
}

// Initialiser l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CustomerClusteringApp();
    
    // Initialiser l'import CSV
    initializeCSVImport();
});

// Fonction pour initialiser l'import CSV
function initializeCSVImport() {
    // Gestion du drag and drop
    const dropZone = document.getElementById('csv-drop-zone');
    const fileInput = document.getElementById('csv-file-input');
    
    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-blue-400', 'bg-blue-50');
        });
        
        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-blue-400', 'bg-blue-50');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-blue-400', 'bg-blue-50');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleCSVFile(files[0]);
            }
        });
        
        dropZone.addEventListener('click', () => {
            if (fileInput) {
                fileInput.click();
            }
        });
    }
    
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleCSVFile(e.target.files[0]);
            }
        });
    }
}

// Gérer le fichier CSV importé
async function handleCSVFile(file) {
    if (!file.name.endsWith('.csv')) {
        showNotification('Veuillez sélectionner un fichier CSV valide', 'error');
        return;
    }
    
    try {
        showLoading('Importation du fichier CSV...');
        
        const result = await csvImporter.importCSV(file);
        
        if (result.success) {
            hideLoading();
            showColumnSelection(result.columns, result.stats);
        } else {
            hideLoading();
            showNotification(`Erreur lors de l'import: ${result.error}`, 'error');
        }
    } catch (error) {
        hideLoading();
        showNotification(`Erreur lors de l'import: ${error.message}`, 'error');
    }
}

// Afficher l'interface de sélection des colonnes
function showColumnSelection(columns, stats) {
    const modal = document.createElement('div');
    modal.id = 'column-selection-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    
    const recommendedColumns = csvImporter.getRecommendedColumns();
    
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b">
                <h2 class="text-2xl font-bold text-gray-900 mb-2">Sélection des colonnes pour l'analyse</h2>
                <p class="text-gray-600">Sélectionnez les colonnes que vous souhaitez inclure dans le clustering</p>
            </div>
            
            <div class="p-6">
                <!-- Aperçu des statistiques -->
                <div class="mb-6 p-4 bg-blue-50 rounded-lg">
                    <h3 class="text-lg font-semibold text-blue-900 mb-3">Aperçu des données</h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                            <span class="text-blue-700">Lignes:</span>
                            <span class="font-semibold">${stats.totalRows}</span>
                        </div>
                        <div>
                            <span class="text-blue-700">Colonnes:</span>
                            <span class="font-semibold">${stats.totalColumns}</span>
                        </div>
                        <div>
                            <span class="text-blue-700">Recommandées:</span>
                            <span class="font-semibold">${recommendedColumns.length}</span>
                        </div>
                    </div>
                </div>
                
                <!-- Liste des colonnes -->
                <div class="space-y-3 mb-6">
                    <div class="flex items-center justify-between p-3 bg-gray-100 rounded-lg font-semibold">
                        <span>Nom de la colonne</span>
                        <span>Type</span>
                    </div>
                    ${columns.map(column => `
                        <div class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                            <div class="flex items-center space-x-3">
                                <input type="checkbox" 
                                       id="col-${column.name}" 
                                       value="${column.name}" 
                                       ${recommendedColumns.includes(column.name) ? 'checked' : ''}
                                       class="column-checkbox w-5 h-5 text-blue-600 rounded focus:ring-blue-500">
                                <label for="col-${column.name}" class="cursor-pointer">
                                    <div class="font-medium text-gray-900">${column.name}</div>
                                    <div class="text-xs text-gray-500">
                                        ${column.sample ? `Ex: ${column.sample.join(', ')}` : ''}
                                    </div>
                                </label>
                            </div>
                            <div class="text-right">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    column.type === 'number' ? 'bg-green-100 text-green-800' : 
                                    column.type === 'date' ? 'bg-blue-100 text-blue-800' : 
                                    'bg-gray-100 text-gray-800'
                                }">
                                    ${column.type}
                                </span>
                                ${recommendedColumns.includes(column.name) ? 
                                    '<span class="ml-2 text-xs text-blue-600 font-medium">Recommandé</span>' : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Boutons d'action -->
                <div class="flex justify-between items-center">
                    <button id="select-recommended" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                        Sélectionner recommandées
                    </button>
                    <div class="space-x-3">
                        <button id="cancel-import" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors">
                            Annuler
                        </button>
                        <button id="process-data" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                            Traiter les données
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Gestion des événements
    document.getElementById('select-recommended').addEventListener('click', () => {
        document.querySelectorAll('.column-checkbox').forEach(checkbox => {
            checkbox.checked = recommendedColumns.includes(checkbox.value);
        });
    });
    
    document.getElementById('cancel-import').addEventListener('click', () => {
        modal.remove();
    });
    
    document.getElementById('process-data').addEventListener('click', () => {
        const selectedColumns = Array.from(document.querySelectorAll('.column-checkbox:checked'))
            .map(cb => cb.value);
        
        if (selectedColumns.length < 2) {
            showNotification('Veuillez sélectionner au moins 2 colonnes', 'warning');
            return;
        }
        
        modal.remove();
        processSelectedData(selectedColumns);
    });
    
    // Animation d'entrée
    anime({
        targets: modal.querySelector('.bg-white'),
        scale: [0.8, 1],
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutCubic'
    });
}

// Traiter les données sélectionnées
function processSelectedData(selectedColumns) {
    try {
        showLoading('Prétraitement des données...');
        
        // Prétraiter les données
        const processedData = csvImporter.preprocessData(selectedColumns);
        csvImporter.generate3DCoordinates();
        
        // Effectuer le clustering
        const clusteringResult = performClusteringOnImportedData(processedData, selectedColumns);
        
        // Mettre à jour le dataManager avec les nouvelles données
        dataManager.setImportedData(
            clusteringResult.customers, 
            clusteringResult.clusters, 
            csvImporter.columns, 
            selectedColumns, 
            csvImporter.dataStats
        );
        
        hideLoading();
        
        // Afficher les tendances
        showDataTrends(selectedColumns);
        
        showNotification('Données importées et traitées avec succès!', 'success');
        
        // Rafraîchir l'affichage
        if (window.app && window.app.refreshDisplay) {
            window.app.refreshDisplay();
        }
        
    } catch (error) {
        hideLoading();
        showNotification(`Erreur lors du traitement: ${error.message}`, 'error');
    }
}

// Effectuer le clustering sur les données importées
function performClusteringOnImportedData(data, selectedColumns) {
    const k = 5; // Nombre de clusters
    const features = selectedColumns;
    
    // Initialiser les centroïdes aléatoirement
    let centroids = [];
    for (let i = 0; i < k; i++) {
        centroids.push({});
        features.forEach(feature => {
            const values = data.map(row => row[feature]).filter(val => !isNaN(val));
            const min = Math.min(...values);
            const max = Math.max(...values);
            centroids[i][feature] = Math.random() * (max - min) + min;
        });
    }

    // Itérations K-means
    for (let iteration = 0; iteration < 10; iteration++) {
        // Assigner chaque point au cluster le plus proche
        data.forEach(customer => {
            let minDistance = Infinity;
            let closestCluster = 0;
            
            centroids.forEach((centroid, clusterIndex) => {
                const distance = calculateDistanceForImportedData(customer, centroid, features);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestCluster = clusterIndex;
                }
            });
            
            customer.clusterId = closestCluster;
        });

        // Recalculer les centroïdes
        centroids = recalculateCentroidsForImportedData(centroids, data, features);
    }

    // Calculer les statistiques des clusters
    const clusters = calculateClusterStatsForImportedData(data, selectedColumns);
    
    return { customers: data, clusters };
}

// Calculer la distance entre deux points pour les données importées
function calculateDistanceForImportedData(point1, point2, features) {
    let sum = 0;
    features.forEach(feature => {
        sum += Math.pow(point1[feature] - point2[feature], 2);
    });
    return Math.sqrt(sum);
}

// Recalculer les centroïdes pour les données importées
function recalculateCentroidsForImportedData(centroids, data, features) {
    const newCentroids = centroids.map(() => {
        const centroid = {};
        features.forEach(feature => centroid[feature] = 0);
        return centroid;
    });

    const clusterCounts = new Array(centroids.length).fill(0);

    data.forEach(customer => {
        const clusterId = customer.clusterId;
        clusterCounts[clusterId]++;
        features.forEach(feature => {
            newCentroids[clusterId][feature] += customer[feature];
        });
    });

    newCentroids.forEach((centroid, index) => {
        if (clusterCounts[index] > 0) {
            features.forEach(feature => {
                centroid[feature] /= clusterCounts[index];
            });
        }
    });

    return newCentroids;
}

// Calculer les statistiques des clusters pour les données importées
function calculateClusterStatsForImportedData(data, selectedColumns) {
    const clusterStats = {};
    
    data.forEach(customer => {
        const clusterId = customer.clusterId;
        if (!clusterStats[clusterId]) {
            clusterStats[clusterId] = {
                count: 0,
                customers: [],
                totals: {}
            };
            selectedColumns.forEach(col => {
                clusterStats[clusterId].totals[col] = 0;
            });
        }
        
        clusterStats[clusterId].count++;
        clusterStats[clusterId].customers.push(customer);
        
        selectedColumns.forEach(col => {
            clusterStats[clusterId].totals[col] += customer[col] || 0;
        });
    });

    return Object.keys(clusterStats).map(clusterId => {
        const stats = clusterStats[clusterId];
        const clusterInfo = {
            id: parseInt(clusterId),
            name: `Cluster ${parseInt(clusterId) + 1}`,
            count: stats.count,
            customers: stats.customers,
            color: dataGenerator.getClusterColor(parseInt(clusterId))
        };
        
        selectedColumns.forEach(col => {
            clusterInfo[`avg${col.charAt(0).toUpperCase() + col.slice(1)}`] = stats.totals[col] / stats.count;
        });
        
        clusterInfo.totalSpent = stats.customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
        clusterInfo.avgSpent = clusterInfo.totalSpent / stats.count;
        
        return clusterInfo;
    });
}

// Afficher les tendances des données
function showDataTrends(selectedColumns) {
    const trends = csvImporter.getDataTrends();
    
    const modal = document.createElement('div');
    modal.id = 'data-trends-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b">
                <h2 class="text-2xl font-bold text-gray-900 mb-2">Tendances des Données</h2>
                <p class="text-gray-600">Analyse automatique des tendances détectées dans vos données</p>
            </div>
            
            <div class="p-6">
                <!-- Corrélations -->
                ${Object.keys(trends.correlations).length > 0 ? `
                    <div class="mb-8">
                        <h3 class="text-lg font-semibold text-gray-900 mb-4">Corrélations détectées</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${Object.entries(trends.correlations).map(([key, value]) => `
                                <div class="p-4 bg-gray-50 rounded-lg">
                                    <div class="font-medium text-gray-900">${key}</div>
                                    <div class="text-sm text-gray-600">
                                        Corrélation: <span class="font-semibold ${Math.abs(value) > 0.7 ? 'text-red-600' : Math.abs(value) > 0.4 ? 'text-yellow-600' : 'text-green-600'}">${value.toFixed(3)}</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                                        <div class="bg-blue-600 h-2 rounded-full" style="width: ${Math.abs(value) * 100}%"></div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Insights -->
                ${trends.insights.length > 0 ? `
                    <div class="mb-8">
                        <h3 class="text-lg font-semibold text-gray-900 mb-4">Insights automatiques</h3>
                        <div class="space-y-3">
                            ${trends.insights.map(insight => `
                                <div class="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-lg">
                                    <p class="text-blue-800">${insight}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Distribution des clusters -->
                <div class="mb-8">
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Répartition des clusters</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        ${dataGenerator.clusters.map(cluster => `
                            <div class="p-4 bg-white border rounded-lg text-center">
                                <div class="w-4 h-4 rounded-full mx-auto mb-2" style="background-color: ${cluster.color}"></div>
                                <div class="font-semibold text-gray-900">${cluster.name}</div>
                                <div class="text-sm text-gray-600">${cluster.count} observations</div>
                                <div class="text-xs text-gray-500 mt-1">
                                    ${Math.round((cluster.count / dataGenerator.customers.length) * 100)}% du total
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex justify-center">
                    <button onclick="this.closest('.fixed').remove()" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        Continuer l'analyse
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Animation d'entrée
    anime({
        targets: modal.querySelector('.bg-white'),
        scale: [0.8, 1],
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutCubic'
    });
}

// Fonctions utilitaires
function showLoading(message) {
    let loading = document.getElementById('loading-overlay');
    if (!loading) {
        loading = document.createElement('div');
        loading.id = 'loading-overlay';
        loading.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        loading.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-lg text-center">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p class="text-lg font-medium">${message}</p>
            </div>
        `;
        document.body.appendChild(loading);
    }
}

function hideLoading() {
    const loading = document.getElementById('loading-overlay');
    if (loading) {
        loading.remove();
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
        type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
        type === 'warning' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
        'bg-blue-100 text-blue-800 border border-blue-200'
    }`;
    notification.innerHTML = `
        <div class="flex items-center">
            <span class="mr-2">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-2 text-gray-500 hover:text-gray-700">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Nettoyer les ressources quand la page est quittée
window.addEventListener('beforeunload', () => {
    if (window.vizManager) {
        window.vizManager.stopAnimation();
        window.vizManager.disposeAllCharts();
    }
}); 