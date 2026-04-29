// Génération de données de clients synthétiques pour le clustering
class CustomerDataGenerator {
    constructor() {
        this.customers = [];
        this.clusters = [];
        this.initializeData();
    }

    initializeData() {
        // Générer 1000 clients avec des caractéristiques réalistes
        const segments = [
            { name: 'VIPs', count: 150, characteristics: { age: [35, 55], income: [80000, 150000], loyalty: [80, 100], spend: [5000, 15000] } },
            { name: 'Réguliers', count: 300, characteristics: { age: [25, 45], income: [40000, 80000], loyalty: [60, 85], spend: [1000, 5000] } },
            { name: 'Occasionnels', count: 250, characteristics: { age: [20, 40], income: [25000, 60000], loyalty: [30, 65], spend: [200, 2000] } },
            { name: 'Nouveaux', count: 200, characteristics: { age: [18, 35], income: [20000, 50000], loyalty: [0, 40], spend: [50, 1000] } },
            { name: 'À Risque', count: 100, characteristics: { age: [30, 60], income: [30000, 70000], loyalty: [20, 50], spend: [100, 1500] } }
        ];

        let customerId = 1;
        segments.forEach((segment, segmentIndex) => {
            for (let i = 0; i < segment.count; i++) {
                const customer = this.generateCustomer(customerId, segment, segmentIndex);
                this.customers.push(customer);
                customerId++;
            }
        });

        // Mélanger les données pour rendre le clustering plus réaliste
        this.shuffleArray(this.customers);
        
        // Initialiser les clusters
        this.performClustering();
    }

    generateCustomer(id, segment, clusterId) {
        const chars = segment.characteristics;
        
        return {
            id: id,
            name: `Client ${id}`,
            age: Math.floor(Math.random() * (chars.age[1] - chars.age[0]) + chars.age[0]),
            income: Math.floor(Math.random() * (chars.income[1] - chars.income[0]) + chars.income[0]),
            loyaltyScore: Math.floor(Math.random() * (chars.loyalty[1] - chars.loyalty[0]) + chars.loyalty[0]),
            totalSpent: Math.floor(Math.random() * (chars.spend[1] - chars.spend[0]) + chars.spend[0]),
            purchaseFrequency: Math.floor(Math.random() * 50 + 1), // 1-50 achats par an
            lastPurchaseDays: Math.floor(Math.random() * 365),
            preferredCategory: this.getRandomCategory(),
            clusterId: clusterId,
            segment: segment.name,
            // Coordonnées pour la visualisation 3D (seront mises à jour par le clustering)
            x: 0, y: 0, z: 0
        };
    }

    getRandomCategory() {
        const categories = ['Électronique', 'Mode', 'Maison', 'Sports', 'Livres', 'Beauté', 'Auto', 'Alimentation'];
        return categories[Math.floor(Math.random() * categories.length)];
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    performClustering() {
        // Algorithme de clustering K-means simplifié
        const k = 5; // Nombre de clusters
        const features = ['age', 'income', 'loyaltyScore', 'totalSpent', 'purchaseFrequency'];
        
        // Normaliser les données
        const normalizedData = this.customers.map(customer => {
            const normalized = { ...customer };
            features.forEach(feature => {
                const values = this.customers.map(c => c[feature]);
                const min = Math.min(...values);
                const max = Math.max(...values);
                normalized[feature] = (customer[feature] - min) / (max - min);
            });
            return normalized;
        });

        // Initialiser les centroïdes aléatoirement
        let centroids = [];
        for (let i = 0; i < k; i++) {
            centroids.push({
                age: Math.random(),
                income: Math.random(),
                loyaltyScore: Math.random(),
                totalSpent: Math.random(),
                purchaseFrequency: Math.random()
            });
        }

        // Itérations K-means
        for (let iteration = 0; iteration < 10; iteration++) {
            // Assigner chaque point au cluster le plus proche
            this.customers.forEach((customer, index) => {
                let minDistance = Infinity;
                let closestCluster = 0;
                
                centroids.forEach((centroid, clusterIndex) => {
                    const distance = this.calculateDistance(normalizedData[index], centroid, features);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestCluster = clusterIndex;
                    }
                });
                
                customer.clusterId = closestCluster;
            });

            // Recalculer les centroïdes
            centroids = this.recalculateCentroids(centroids, features);
        }

        // Générer les coordonnées 3D pour la visualisation
        this.generate3DCoordinates();
        
        // Calculer les statistiques des clusters
        this.calculateClusterStats();
    }

    calculateDistance(point1, point2, features) {
        let sum = 0;
        features.forEach(feature => {
            sum += Math.pow(point1[feature] - point2[feature], 2);
        });
        return Math.sqrt(sum);
    }

    recalculateCentroids(centroids, features) {
        const newCentroids = centroids.map(() => {
            const centroid = {};
            features.forEach(feature => centroid[feature] = 0);
            return centroid;
        });

        const clusterCounts = new Array(centroids.length).fill(0);

        this.customers.forEach(customer => {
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

    generate3DCoordinates() {
        // Utiliser l'âge, le revenu et le score de fidélité pour les coordonnées 3D
        const features = ['age', 'income', 'loyaltyScore'];
        
        this.customers.forEach(customer => {
            customer.x = (customer.age - 18) / (60 - 18) * 100 - 50; // Normaliser entre -50 et 50
            customer.y = (customer.income - 20000) / (150000 - 20000) * 100 - 50;
            customer.z = (customer.loyaltyScore - 0) / (100 - 0) * 100 - 50;
        });
    }

    calculateClusterStats() {
        const clusterStats = {};
        
        this.customers.forEach(customer => {
            const clusterId = customer.clusterId;
            if (!clusterStats[clusterId]) {
                clusterStats[clusterId] = {
                    count: 0,
                    totalAge: 0,
                    totalIncome: 0,
                    totalLoyalty: 0,
                    totalSpent: 0,
                    customers: []
                };
            }
            
            clusterStats[clusterId].count++;
            clusterStats[clusterId].totalAge += customer.age;
            clusterStats[clusterId].totalIncome += customer.income;
            clusterStats[clusterId].totalLoyalty += customer.loyaltyScore;
            clusterStats[clusterId].totalSpent += customer.totalSpent;
            clusterStats[clusterId].customers.push(customer);
        });

        // Convertir en tableau de clusters
        this.clusters = Object.keys(clusterStats).map(clusterId => {
            const stats = clusterStats[clusterId];
            return {
                id: parseInt(clusterId),
                name: `Cluster ${parseInt(clusterId) + 1}`,
                count: stats.count,
                avgAge: Math.round(stats.totalAge / stats.count),
                avgIncome: Math.round(stats.totalIncome / stats.count),
                avgLoyalty: Math.round(stats.totalLoyalty / stats.count),
                avgSpent: Math.round(stats.totalSpent / stats.count),
                totalSpent: stats.totalSpent,
                customers: stats.customers,
                color: this.getClusterColor(parseInt(clusterId))
            };
        });
    }

    getClusterColor(clusterId) {
        const colors = ['#3182ce', '#38a169', '#d69e2e', '#e53e3e', '#805ad5'];
        return colors[clusterId % colors.length];
    }

    // Méthodes utilitaires pour le filtrage et la recherche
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

    searchCustomers(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.customers.filter(customer => 
            customer.name.toLowerCase().includes(lowercaseQuery) ||
            customer.preferredCategory.toLowerCase().includes(lowercaseQuery)
        );
    }

    getCustomerById(id) {
        return this.customers.find(customer => customer.id === id);
    }

    getClusterById(id) {
        return this.clusters.find(cluster => cluster.id === id);
    }

    // Statistiques globales
    getGlobalStats() {
        const totalCustomers = this.customers.length;
        const totalSpent = this.customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
        const avgAge = Math.round(this.customers.reduce((sum, customer) => sum + customer.age, 0) / totalCustomers);
        const avgIncome = Math.round(this.customers.reduce((sum, customer) => sum + customer.income, 0) / totalCustomers);
        const avgLoyalty = Math.round(this.customers.reduce((sum, customer) => sum + customer.loyaltyScore, 0) / totalCustomers);

        return {
            totalCustomers,
            totalSpent,
            avgAge,
            avgIncome,
            avgLoyalty,
            clusterCount: this.clusters.length
        };
    }
}

// Instance globale du générateur de données
const dataGenerator = new CustomerDataGenerator();