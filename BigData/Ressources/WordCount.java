
/*
  Initiation aux Big Data
  --
  TP: comptage des nombres d'occurrence de mots.
  --
  WordCount.java: classe driver (contient le main du programme).
*/

package tp.bigdata;


import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

//Note classe Driver (contient le main du programme Hadoop).
public class WordCount {

	 public static void main(String[] args) throws Exception {
		
		 // Crée un objet de configuration Hadoop.
		 Configuration conf = new Configuration();
		 
		 // Obtient un nouvel objet Job: une tâche Hadoop. On fournit la configuration Hadoop ainsi qu'une description
		 // textuelle de la tâche.
		 Job job = Job.getInstance(conf, "WordCount: comptage d'occurrences de mots");
		 
		 // Définit les classes Driver, Map et Reduce.
		 job.setJarByClass(WordCount.class);
		 job.setMapperClass(WordCountMapper.class);
		 //job.setCombinerClass(WordCountReducer.class);
		 job.setReducerClass(WordCountReducer.class);
		 
		 // Définit les types clefs/valeurs de notre programme Hadoop.
		 job.setOutputKeyClass(Text.class);
		 job.setOutputValueClass(IntWritable.class);
		 
		 // Définit les fichiers d'entrée du programme et le répertoire des résultats.
		 // On se sert du premier et du deuxième argument restants pour permettre à l'utilisateur de les spécifier
		 // en ligne de commande lors de l'exécution.
		 FileInputFormat.addInputPath(job, new Path(args[0]));
		 FileOutputFormat.setOutputPath(job, new Path(args[1]));
		 
		 // On lance la tâche Hadoop. Si elle s'est effectuée correctement, on renvoie 0. Sinon, on renvoie 1.
		 System.exit(job.waitForCompletion(true) ? 0 : 1);
	}
}
