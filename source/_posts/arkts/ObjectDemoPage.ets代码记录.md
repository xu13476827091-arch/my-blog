---
title: ObjectDemoPage.ets 代码记录
date: 2026-12-25
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---

> 来源：`entry/src/main/ets/pages/ObjectDemoPage.ets`
> 记录时间：2026-12-25
> 说明：以下为当前 `ObjectDemoPage.ets` 的全部代码，未改动。

````ts
import { Cooker, Fish, MyMath, Pig, Vegetable } from '../common/Cooker'
import {Employee,Programmer,Manager, Tester, Fronter} from '../common/Employee'

@Entry
@Component
struct ObjectDemoPage {

  build() {
    Column() {
      Button('对象测试1').onClick((event: ClickEvent) => {
        //emp就是一个对象，可以使用.去访问对象中的属性和行为
        let emp =  new Employee('阳','男',8000,0)
        emp.getsal()
        emp.show()
        console.log('xu','收入',emp.getIncome())
      })

      Button('继承案例').onClick((event: ClickEvent) => {
        try{
          let emp1 = new Programmer('xu','男',9000,100)
          let emp2 = new Manager('SB','男',9000,100)
          let emp3 = new Tester('LEZI','男',9000,100)
          let emp4 = new Fronter('小黄','男',6000,100)
          AlertDialog.show({message:emp1.getIncome()+" "+emp2.getIncome()+" "+emp3.getIncome()+" "+emp4.getIncome()})

        }catch (err) {
          AlertDialog.show({message:JSON.stringify(err)})
        }
      })

      Button('重载').onClick((event: ClickEvent) => {
        let cook = new Cooker()
        cook.cook(new Fish())
        cook.cook(new Vegetable())

        MyMath.pi;
        MyMath.show()
      })


    }
    .height('100%')
    .width('100%')
  }
}
````
