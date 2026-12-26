---
title: Cooker.ets 代码记录
date: 2026-12-25
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---

> 来源：`entry/src/main/ets/common/Cooker.ets`
> 记录时间：2026-12-25
> 说明：以下为当前 `Cooker.ets` 的全部代码，未改动。

````ts


//食物类


export class Food{

  beCook():void{

  }
}

export  class Vegetable extends Food{
  beCook(): void {
    console.log('素菜')
  }
}

export class Fish extends Food{
  beCook(): void {
    console.log('Fish')
  }
}

export class Pig extends Food{
  beCook(): void {
    console.log('Pig')
  }
}


//厨师类

export class Cooker{

  // cook(food:Fish);
  //
  // cook(food:Vegetable);
  //
  // cook(food:Pig);
  //
  // cook(food:Pig | Fish| Vegetable){

  //}


  //动态多态
  //这个方法可以传递各种类型的对象过来
  //父类以下的子类（包括父类）都可以传递过来
  cook(food: Food){
    food.beCook()
  }

}

export class MyMath{
  static pi :number = 3.1415926

  static show(){

  }

  static {
    console.log('xu','静态代码块')
  }
}

//单例模式：一个类只有一个对象，这个是类的设计者的责任，而不是使用者的责任

export class DbHelper{
  static instace:DbHelper = new DbHelper()
  private constructor() {
  }

  static getInstace():DbHelper{
    // if(DbHelper.instace == null){
    //   DbHelper.instace = new DbHelper()
    // }
    return DbHelper.instace
  }




}
````
