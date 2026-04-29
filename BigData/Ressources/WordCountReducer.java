
/*
  Initiation aux Big Data
  --
  TP: comptage des nombres d'occurrence de mots.
  --
  WordCountReducer.java: classe REDUCE (contient le code du Reducer).
*/


package tp.bigdata;

import java.io.IOException;

import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Reducer;

public class WordCountReducer extends Reducer<Text,IntWritable,Text,IntWritable> {
	
	// La fonction REDUCE elle-même. Les arguments: la clef key, la liste de toutes les valeurs associées
	public void reduce(Text key, Iterable<IntWritable> values, Context context) throws IOException, InterruptedException {
        int total = 0;
        
        // Pour chaque valeur associé à la clef key
        for (IntWritable val : values) {
        	// on incrémente le compteur
            total++ ;
        }
        
        // On renvoie le couple (clef;compteur)
        // après avoir converti l'entier total en type Hadoop IntWritable
        context.write(key, new IntWritable(total));  
    }
}