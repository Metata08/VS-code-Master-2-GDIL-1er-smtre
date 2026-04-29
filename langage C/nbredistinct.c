#include<stdio.h>
#include<stdlib.h>

int main()
{
    int n,tab[10];
    int q=n,r,test;
    printf("Donner un nbre positif : ");
    scanf("%d",&n);
   
    for (int i = 0; i < 10; i++)
    {
        tab[i]=0;
    }
    
    while(q>0)
    {
        r=q%10;

        tab[r]=tab[r]+1;
        
        q=q/10;
    }

    test=1;
    for (int i = 0; i < 10; i++)
    {
        if(tab[i]>1)
        {
            test=0;
            break;
        }
    }
    

    if (test==1)
    {
        printf(" ===>  Le nombre %d est distinct \n",n);
    }
    else
        printf(" ===>  Le nombre %d n'est pas  distinct \n",n);
  
return 0;
}

// le nbr distinct le plus grand : 0123456789