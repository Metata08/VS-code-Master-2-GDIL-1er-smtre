// Gestionnaire d'import CSV et de prétraitement des données
class CSVImporter {
    constructor() {
        this.originalData = [];
        this.processedData = [];
        this.columns = [];
        this.selectedColumns = [];
        this.dataStats = {};
    }

    // Fonction principale pour importer et traiter un fichier CSV
    async importCSV(file) {
        try {
            const text = await this.readFile(file);
            this.originalData = this.parseCSV(text);
            this.columns = this.detectColumns();
            this.dataStats = this.calculateStats();
            return {
                success: true,
                data: this.originalData,
                columns: this.columns,
                stats: this.dataStats
            };
        } catch (error) {
            console.error('Erreur lors de l\'import du CSV:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Lire le fichier CSV
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
            reader.readAsText(file);
        });
    }

    // Parser le contenu CSV
    parseCSV(text) {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) {
            throw new Error('Le fichier CSV doit contenir au moins une ligne d\'en-tête et une ligne de données');
        }

        const headers = this.parseCSVLine(lines[0]);
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        return data;
    }

    // Parser une ligne CSV (gestion des guillemets et des virgules)
    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }

    // Détecter les colonnes et leur type
    detectColumns() {
        if (this.originalData.length === 0) return [];
        
        const firstRow = this.originalData[0];
        return Object.keys(firstRow).map(columnName => {
            const values = this.originalData.slice(0, 100).map(row => row[columnName]).filter(val => val && val.trim() !== '');
            const dataType = this.inferDataType(values);
            
            return {
                name: columnName,
                type: dataType,
                numeric: dataType === 'number',
                sample: values.slice(0, 3)
            };
        });
    }

    // Inférer le type de données
    inferDataType(values) {
        if (values.length === 0) return 'string';
        
        const sample = values.slice(0, 10);
        const numericCount = sample.filter(val => !isNaN(val) && val.trim() !== '').length;
        
        if (numericCount === sample.length) {
            return 'number';
        }
        
        // Vérifier si c'est une date
        const dateRegex = /^\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/;
        if (sample.some(val => dateRegex.test(val))) {
            return 'date';
        }
        
        return 'string';
    }

    // Calculer les statistiques des données
    calculateStats() {
        const stats = {
            totalRows: this.originalData.length,
            totalColumns: this.columns.length,
            missingValues: {},
            dataTypes: {},
            numericStats: {}
        };

        // Statistiques par colonne
        this.columns.forEach(column => {
            const values = this.originalData.map(row => row[column.name]).filter(val => val && val.trim() !== '');
            
            stats.missingValues[column.name] = this.originalData.length - values.length;
            stats.dataTypes[column.name] = column.type;
            
            if (column.type === 'number') {
                const numericValues = values.map(v => parseFloat(v)).filter(v => !isNaN(v));
                if (numericValues.length > 0) {
                    stats.numericStats[column.name] = {
                        min: Math.min(...numericValues),
                        max: Math.max(...numericValues),
                        mean: numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length,
                        median: this.calculateMedian(numericValues),
                        stdDev: this.calculateStdDev(numericValues)
                    };
                }
            }
        });

        return stats;
    }

    // Calculer la médiane
    calculateMedian(values) {
        const sorted = values.sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    }

    // Calculer l'écart-type
    calculateStdDev(values) {
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
        return Math.sqrt(squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length);
    }

    // Prétraiter les données selon les colonnes sélectionnées
    preprocessData(selectedColumns) {
        if (!selectedColumns || selectedColumns.length === 0) {
            throw new Error('Aucune colonne sélectionnée pour le prétraitement');
        }

        this.selectedColumns = selectedColumns;
        this.processedData = [];

        this.originalData.forEach((row, index) => {
            const processedRow = {
                id: index + 1,
                name: `Observation ${index + 1}`,
                clusterId: 0 // Sera mis à jour par le clustering
            };

            let hasValidData = false;
            
            selectedColumns.forEach(columnName => {
                const value = row[columnName];
                const columnInfo = this.columns.find(col => col.name === columnName);
                
                if (value && value.trim() !== '' && columnInfo) {
                    if (columnInfo.type === 'number') {
                        const numericValue = parseFloat(value);
                        if (!isNaN(numericValue)) {
                            processedRow[columnName] = numericValue;
                            hasValidData = true;
                        }
                    } else {
                        processedRow[columnName] = value;
                        hasValidData = true;
                    }
                } else {
                    // Valeur manquante - utiliser la médiane ou la moyenne
                    if (columnInfo && columnInfo.type === 'number' && this.dataStats.numericStats[columnName]) {
                        processedRow[columnName] = this.dataStats.numericStats[columnName].mean;
                    } else {
                        processedRow[columnName] = 0;
                    }
                }
            });

            if (hasValidData) {
                this.processedData.push(processedRow);
            }
        });

        // Normaliser les données numériques
        this.normalizeData();
        
        return this.processedData;
    }

    // Normaliser les données numériques
    normalizeData() {
        this.selectedColumns.forEach(columnName => {
            const columnInfo = this.columns.find(col => col.name === columnName);
            if (columnInfo && columnInfo.type === 'number') {
                const values = this.processedData.map(row => row[columnName]).filter(val => !isNaN(val));
                if (values.length > 0) {
                    const min = Math.min(...values);
                    const max = Math.max(...values);
                    const range = max - min;
                    
                    if (range > 0) {
                        this.processedData.forEach(row => {
                            row[columnName] = (row[columnName] - min) / range;
                        });
                    }
                }
            }
        });
    }

    // Générer des coordonnées 3D pour la visualisation
    generate3DCoordinates() {
        if (this.selectedColumns.length < 3) {
            // Utiliser les premières colonnes disponibles
            const availableColumns = this.selectedColumns.slice(0, 3);
            this.processedData.forEach(row => {
                row.x = availableColumns[0] ? (row[availableColumns[0]] || 0) * 100 - 50 : Math.random() * 100 - 50;
                row.y = availableColumns[1] ? (row[availableColumns[1]] || 0) * 100 - 50 : Math.random() * 100 - 50;
                row.z = availableColumns[2] ? (row[availableColumns[2]] || 0) * 100 - 50 : Math.random() * 100 - 50;
            });
        } else {
            // Utiliser les 3 premières colonnes sélectionnées
            this.processedData.forEach(row => {
                row.x = row[this.selectedColumns[0]] * 100 - 50;
                row.y = row[this.selectedColumns[1]] * 100 - 50;
                row.z = row[this.selectedColumns[2]] * 100 - 50;
            });
        }
    }

    // Obtenir les tendances des données
    getDataTrends() {
        const trends = {
            correlations: {},
            distributions: {},
            insights: []
        };

        // Calculer les corrélations entre colonnes numériques
        const numericColumns = this.selectedColumns.filter(colName => {
            const colInfo = this.columns.find(col => col.name === colName);
            return colInfo && colInfo.type === 'number';
        });

        for (let i = 0; i < numericColumns.length; i++) {
            for (let j = i + 1; j < numericColumns.length; j++) {
                const correlation = this.calculateCorrelation(numericColumns[i], numericColumns[j]);
                const key = `${numericColumns[i]} vs ${numericColumns[j]}`;
                trends.correlations[key] = correlation;
            }
        }

        // Distribution des données pour chaque colonne
        this.selectedColumns.forEach(columnName => {
            const columnInfo = this.columns.find(col => col.name === columnName);
            if (columnInfo && columnInfo.type === 'number') {
                trends.distributions[columnName] = this.calculateDistribution(columnName);
            }
        });

        // Générer des insights
        trends.insights = this.generateInsights(trends);

        return trends;
    }

    // Calculer la corrélation entre deux colonnes
    calculateCorrelation(col1, col2) {
        const values1 = this.processedData.map(row => row[col1]).filter(val => !isNaN(val));
        const values2 = this.processedData.map(row => row[col2]).filter(val => !isNaN(val));
        
        if (values1.length !== values2.length || values1.length === 0) return 0;

        const mean1 = values1.reduce((sum, val) => sum + val, 0) / values1.length;
        const mean2 = values2.reduce((sum, val) => sum + val, 0) / values2.length;

        let numerator = 0;
        let sum1 = 0;
        let sum2 = 0;

        for (let i = 0; i < values1.length; i++) {
            const diff1 = values1[i] - mean1;
            const diff2 = values2[i] - mean2;
            numerator += diff1 * diff2;
            sum1 += diff1 * diff1;
            sum2 += diff2 * diff2;
        }

        const denominator = Math.sqrt(sum1 * sum2);
        return denominator === 0 ? 0 : numerator / denominator;
    }

    // Calculer la distribution des données
    calculateDistribution(columnName) {
        const values = this.processedData.map(row => row[columnName]).filter(val => !isNaN(val));
        const min = Math.min(...values);
        const max = Math.max(...values);
        const range = max - min;
        
        // Créer 10 buckets pour l'histogramme
        const buckets = new Array(10).fill(0);
        const bucketSize = range / 10;
        
        values.forEach(value => {
            const bucketIndex = Math.min(Math.floor((value - min) / bucketSize), 9);
            buckets[bucketIndex]++;
        });

        return {
            min,
            max,
            buckets,
            bucketSize
        };
    }

    // Générer des insights basés sur les tendances
    generateInsights(trends) {
        const insights = [];

        // Analyser les corrélations
        Object.entries(trends.correlations).forEach(([key, correlation]) => {
            const absCorr = Math.abs(correlation);
            if (absCorr > 0.7) {
                const strength = absCorr > 0.9 ? 'très forte' : absCorr > 0.8 ? 'forte' : 'modérée';
                const direction = correlation > 0 ? 'positive' : 'négative';
                insights.push(`Corrélations ${strength} ${direction} détectée entre ${key}`);
            }
        });

        // Analyser les distributions
        Object.entries(trends.distributions).forEach(([column, distribution]) => {
            const maxBucket = Math.max(...distribution.buckets);
            const totalValues = distribution.buckets.reduce((sum, val) => sum + val, 0);
            const maxPercentage = (maxBucket / totalValues) * 100;
            
            if (maxPercentage > 50) {
                insights.push(`La colonne ${column} montre une concentration importante dans une plage spécifique`);
            }
        });

        return insights;
    }

    // Obtenir les colonnes recommandées pour le clustering
    getRecommendedColumns() {
        return this.columns.filter(column => {
            // Recommander les colonnes numériques avec une bonne variabilité
            if (column.type !== 'number') return false;
            
            const stats = this.dataStats.numericStats[column.name];
            if (!stats) return false;
            
            // Vérifier la variabilité (écart-type > 0.1 * moyenne)
            const coefficientOfVariation = stats.stdDev / stats.mean;
            return coefficientOfVariation > 0.1;
        }).map(col => col.name);
    }
}

// Instance globale de l'importateur CSV
const csvImporter = new CSVImporter();