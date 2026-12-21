---
title: signPage.ets 代码记录
date: 2026-12-21
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---

# signPage.ets 代码记录

> 来源：entry/src/main/ets/pages/signPage.ets
> 记录时间：2026-12-21

````ts
@Entry
@Component
struct SignPage {
  @State message: string = 'Hello World';

  build() {
    Column(){

      Button('运算符').onClick((event: ClickEvent) => {


        //赋值运算符 =，+=，-=，*=，/=，%=
        let a = 10
        let b = 20
        a += b
        console.log('ken',a,b)


        //算术运算符 +,-,*,/,%

        //关系运算符 >,<,==,>=,<=,!=

        //逻辑运算符 &&,||,!
        //给定年份，判断是否是闰年
        //能被4，但不能被100、或者能被400整除的年
        let year = 2000
        if((year %4==0 && year % 100 !=0)||year % 400==0){
          console.log('ken',`${year}是闰年`)
        }else {
          console.log('ken',`${year}是平年`)
        }


        //位运算符

        //三元运算符



      })

      Button('成绩等级').onClick((event: ClickEvent) => {
        let score = -90

        if(score>=90){
          console.log('ken','优秀')
        }else if (score>=80 && score<90) {
          console.log('ken','良好');
        }else if(score>=70 && score<80){
          console.log('ken','中等')
        }else if(score>=60 && score<70){
          console.log('ken','及格')
        }else{
          console.log('ken','不及格')
        }
      })

      Button('菜单').onClick((event: ClickEvent) => {
        let arr:string[] = [
          "1.红烧肉",
          "2.辣子鸡",
          "3.酸菜鱼",
          "4.干煸土豆",
        ]

        let foodStr:string

        let food = '1'
        switch (food){
          case '1':
            foodStr = arr[0]
            break;

          case '2':
            foodStr =arr[1]
            break;

          case '3':
            foodStr =arr[2]
            break;

          case '4':
            foodStr=arr[3]
            break;

          default :
            foodStr = '没有这个食物'
        }


        AlertDialog.show({message:`您选择的食物是:${foodStr}`})
      })

      Button('循环结构').onClick((event: ClickEvent) => {
        try {
          let arr: string[] = [
            "1.红烧肉",
            "2.辣子鸡",
            "3.酸菜鱼",
            "4.干煸土豆",
          ]

          //for (let i = 0; i < arr.length; i++) {
          // console.log('ken', arr[i]);
          //}

          // for (let a of arr){
          //   console.log('ken',a)
          // }

          // let index = 0
          // while (true) {
          //   if (index >= arr.length) {
          //     break
          //   }
          //
          //   console.log('ken', arr[index])
          //   index++
          // }

          // let index=0
          // do{
          //   console.log('ken',arr[index]);
          //   index++
          // } while (index>=arr.length)

        } catch (err) {
          this.getUIContext().getPromptAction().showDialog({
            message: JSON.stringify(err)
          })
        }
      })
    }
    .height('100%')
    .width('100%')
  }
}
```
