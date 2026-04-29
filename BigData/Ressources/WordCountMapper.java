
/*
  Initiation aux Big Data
  --
  TP: comptage des nombres d'occurrence de mots.
  --
  WordCountMapper.java: classe MAP (contient le code du Mapper).
*/

package tp.bigdata;

import java.io.IOException;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Mapper;

public class WordCountMapper extends Mapper<Object, Text, Text, IntWritable> {
	private final static IntWritable one = new IntWritable(1);
    private Text word = new Text();
    
    // La fonction MAP elle-même.
    public void map(Object key, Text value, Context context) throws IOException, InterruptedException {
    	
    	// On découpe chaque ligne reçue en plusieurs mots, selon le caractère "espace"
    	// words est donc le tableau contenant les mots de la ligne.
    	String[] words = value.toString().split(" ") ;
    	
    	// Pour chaque mot du tableau "words"
    	for (String str: words) {
    		// On convertit le String clef en type Hadoop (Text).
    		word.set(str);
    		// On renvoie comme résultat du Map le couple <clef;valeur> = <le mot, 1>
    		context.write(word, one);  
    	}
    }
}


