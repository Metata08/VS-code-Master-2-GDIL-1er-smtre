#include<stdio.h>
#include<stdlib.h>

int main()
{
int l,resultat=1,temp;

printf("Donner un entier positif : ");

scanf("%d",&l);

for(int i=1;i<=l;i++)
{ 
	temp=resultat; //resutat au depart 
	

    for (int j = 1; j < i; j++)
    {
        resultat=resultat+temp;
    }
    

printf(" P(%d) = %d  \n",l,resultat );
}

printf(" Final :  P(%d) = %d \n ",l,resultat );

return 0;
}

