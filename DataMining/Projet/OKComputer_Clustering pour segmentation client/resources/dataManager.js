// Gestionnaire de données principal - utilise les données importées ou les données générées par défaut
class DataManager {
    constructor() {
        this.isUsingImportedData = false;
        this.customers = [];
        this.clusters = [];
        this.columns = [];
        this.selectedColumns = [];
        this.dataStats = {};
        this.originalData = [];
        
        // Initialiser avec les données générées par défaut
        this.initializeDefaultData();
    }
    
    initializeDefaultData() {
        // Utiliser les données du dataGenerator comme fallback
        this.customers = [...dataGenerator.customers];
        this.clusters = [...dataGenerator.clusters];
        this.isUsingImportedData = false;
        
        // Définir les colonnes par défaut
        this.columns = [
            { name: 'age', type: 'number', numeric: true },
            { name: 'income', type: 'number', numeric: true },
            { name: 'loyaltyScore', type: 'number', numeric: true },
            { name: 'totalSpent', type: 'number', numeric: true },
            { name: 'purchaseFrequency', type: 'number', numeric: true }
        ];
        
        this.selectedColumns = ['age', 'income', 'loyaltyScore', 'totalSpent', 'purchaseFrequency'];
    }
    
    // Définir les données importées
    setImportedData(customers, clusters, columns, selectedColumns, dataStats) {
        this.customers = customers;
        this.clusters = clusters;
        this.columns = columns;
        this.selectedColumns = selectedColumns;
        this.dataStats = dataStats;
        this.isUsingImportedData = true;
        
        // Sauvegarder les données originales
        this.originalData = customers.map(customer => ({ ...customer }));
    }
    
    // Obtenir les clients
    getCustomers() {
        return this.customers;
    }
    
    // Obtenir les clusters
    getClusters() {
        return this.clusters;
    }
    
    // Obtenir les colonnes
    getColumns() {
        return this.columns;
    }
    
    // Obtenir les colonnes sélectionnées
    getSelectedColumns() {
        return this.selectedColumns;
    }
    
    // Obtenir les statistiques
    getDataStats() {
        return this.dataStats;
    }
    
    // Vérifier si on utilise des données importées
    isImportedData() {
        return this.isUsingImportedData;
    }
    
    // Obtenir les statistiques globales
    getGlobalStats() {
        if (this.customers.length === 0) {
            return {
                totalCustomers: 0,
                totalSpent: 0,
                avgAge: 0,
                avgIncome: 0,
                avgLoyalty: 0,
                clusterCount: 0
            };
        }
        
        const totalCustomers = this.customers.length;
        
        if (this.isUsingImportedData) {
            // Calculer les statistiques basées sur les colonnes sélectionnées
            let totalSpent = 0;
            let totalAge = 0;
            let totalIncome = 0;
            let totalLoyalty = 0;
            let validSpent = 0;
            let validAge = 0;
            let validIncome = 0;
            let validLoyalty = 0;
            
            this.customers.forEach(customer => {
                if (typeof customer.totalSpent === 'number' && !isNaN(customer.totalSpent)) {
                    totalSpent += customer.totalSpent;
                    validSpent++;
                }
                if (typeof customer.age === 'number' && !isNaN(customer.age)) {
                    totalAge += customer.age;
                    validAge++;
                }
                if (typeof customer.income === 'number' && !isNaN(customer.income)) {
                    totalIncome += customer.income;
                    validIncome++;
                }
                if (typeof customer.loyaltyScore === 'number' && !isNaN(customer.loyaltyScore)) {
                    totalLoyalty += customer.loyaltyScore;
                    validLoyalty++;
                }
            });
            
            return {
                totalCustomers,
                totalSpent: validSpent > 0 ? totalSpent : 0,
                avgAge: validAge > 0 ? Math.round(totalAge / validAge) : 0,
                avgIncome: validIncome > 0 ? Math.round(totalIncome / validIncome) : 0,
                avgLoyalty: validLoyalty > 0 ? Math.round(totalLoyalty / validLoyalty) : 0,
                clusterCount: this.clusters.length
            };
        } else {
            // Utiliser la méthode du dataGenerator pour les données par défaut
            return dataGenerator.getGlobalStats();
        }
    }
    
    // Filtrer les clients
    filterCustomers(filters) {
        return this.customers.filter(customer => {
            if (filters.clusterId !== undefined && customer.clusterId !== filters.clusterId) return false;
            if (filters.minAge && customer.age < filters.minAge) return false;
            if (filters.maxAge && customer.age > filters.maxAge) return false;
            if (filters.minIncome && customer.income < filters.minIncome) return false;
            if (filters.maxIncome && customer.income > filters.maxIncome) return false;
            if (filters.minLoyalty && customer.loyaltyScore < filters.minLoyalty) return false;
            if (filters.maxLoyalty && customer.loyaltyScore > filters.maxLoyalty) return false;
            return true;
        });
    }
    
    // Rechercher des clients
    searchCustomers(query) {
        if (!query.trim()) return this.customers;
        
        const lowercaseQuery = query.toLowerCase();
        return this.customers.filter(customer => {
            // Recherche dans le nom
            if (customer.name && customer.name.toLowerCase().includes(lowercaseQuery)) return true;
            
            // Recherche dans les colonnes textuelles
            for (let key in customer) {
                if (typeof customer[key] === 'string' && customer[key].toLowerCase().includes(lowercaseQuery)) {
                    return true;
                }
            }
            return false;
        });
    }
    
    // Obtenir un client par ID
    getCustomerById(id) {
        return this.customers.find(customer => customer.id === id);
    }
    
    // Obtenir un cluster par ID
    getClusterById(id) {
        return this.clusters.find(cluster => cluster.id === id);
    }
    
    // Obtenir une couleur pour un cluster
    getClusterColor(clusterId) {
        const colors = ['#3182ce', '#38a169', '#d69e2e', '#e53e3e', '#805ad5', '#dd6b20', '#38b2ac'];
        return colors[clusterId % colors.length];
    }
    
    // Mettre à jour les clusters après un nouveau clustering
    updateClusters(clusters) {
        this.clusters = clusters;
    }
    
    // Obtenir les données pour les graphiques
    getChartData() {
        if (this.isUsingImportedData) {
            // Adapter les données pour les graphiques selon les colonnes disponibles
            const clusterData = this.clusters.map(cluster => ({
                name: cluster.name,
                value: cluster.count
            }));
            
            const spendData = {
                categories: this.clusters.map(c => c.name),
                values: this.clusters.map(c => c.avgSpent || 0)
            };
            
            return { clusterData, spendData };
        } else {
            // Utiliser les données par défaut
            const clusterData = dataGenerator.clusters.map(cluster => ({
                name: cluster.name,
                value: cluster.count
            }));
            
            const spendData = {
                categories: dataGenerator.clusters.map(c => c.name),
                values: dataGenerator.clusters.map(c => c.avgSpent)
            };
            
            return { clusterData, spendData };
        }
    }
    
    // Obtenir les données pour le nuage de points
    getScatterData() {
        if (this.isUsingImportedData) {
            // Trouver les colonnes numériques pour le scatter plot
            const numericColumns = this.columns.filter(col => col.type === 'number');
            
            if (numericColumns.length >= 2) {
                const series = this.clusters.map(cluster => ({
                    name: cluster.name,
                    type: 'scatter',
                    data: cluster.customers.map(customer => [
                        customer[numericColumns[0].name] || 0,
                        customer[numericColumns[1].name] || 0,
                        customer.loyaltyScore || 50,
                        customer.name || `Client ${customer.id}`
                    ]),
                    itemStyle: {
                        color: cluster.color,
                        opacity: 0.7
                    },
                    symbolSize: function(data) {
                        return Math.max(data[2] / 10, 5);
                    }
                }));
                
                return { series };
            }
        }
        
        // Fallback sur les données par défaut ou données générées
        return window.app ? window.app.prepareScatterData() : { series: [] };
    }
    
    // Exporter les données
    exportData(format = 'csv') {
        if (this.customers.length === 0) {
            showNotification('Aucune donnée à exporter', 'warning');
            return;
        }
        
        let content = '';
        let filename = '';
        let mimeType = '';
        
        if (format === 'csv') {
            // Créer l'en-tête CSV
            const headers = ['ID', 'Nom', 'Cluster'];
            
            // Ajouter les colonnes sélectionnées
            this.selectedColumns.forEach(col => {
                headers.push(col.charAt(0).toUpperCase() + col.slice(1));
            });
            
            content = headers.join(',') + '\n';
            
            // Ajouter les données
            this.customers.forEach(customer => {
                const row = [
                    customer.id,
                    customer.name || `Observation ${customer.id}`,
                    `Cluster ${customer.clusterId + 1}`
                ];
                
                this.selectedColumns.forEach(col => {
                    row.push(customer[col] || '');
                });
                
                content += row.join(',') + '\n';
            });
            
            filename = 'clustering_results.csv';
            mimeType = 'text/csv;charset=utf-8;';
            
        } else if (format === 'json') {
            const exportData = {
                metadata: {
                    exportDate: new Date().toISOString(),
                    totalCustomers: this.customers.length,
                    totalClusters: this.clusters.length,
                    selectedColumns: this.selectedColumns,
                    isImportedData: this.isUsingImportedData
                },
                customers: this.customers,
                clusters: this.clusters
            };
            
            content = JSON.stringify(exportData, null, 2);
            filename = 'clustering_results.json';
            mimeType = 'application/json;charset=utf-8;';
        }
        
        // Télécharger le fichier
        const blob = new Blob([content], { type: mimeType });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification(`Données exportées avec succès (${format.toUpperCase()})`, 'success');
    }
}

// Instance globale du gestionnaire de données
const dataManager = new DataManager();