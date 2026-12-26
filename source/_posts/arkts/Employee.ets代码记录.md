---
title: Employee.ets 代码记录
date: 2026-12-25
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---

> 来源：`entry/src/main/ets/common/Employee.ets`
> 记录时间：2026-12-25
> 说明：以下为当前 `Employee.ets` 的全部代码，未改动。

````ts
//公司里有很多员工，员工有不同的种类，程序员，项目经理，测试人员,前台

//员工有共同的属性（字段）和行为（函数）

//都有姓名，性别，工资，奖金

//行为：
//方法（面向世界）、函数（面向过程）
export class Employee{

  //有三个访问修饰符，private,protected,public
  //public是默认的
  name:string
  sex:String
  sal:number
  comm:number

  setSal(sal:number){
    this.sal = sal
  }

  getsal(){
    return this.sal
  }
  //构造方法（只能写一个，不能有多个构造方法）
  constructor(name: string, sex: String, sal: number, comm: number) {
    this.name = name
    this.sex = sex
    this.sal = sal
    this.comm = comm
  }

  show(){
    console.log('xu',this.name,this.sex,this.sal,this.comm);
  }

  getIncome(): number {
    return this.sal + this.comm
  }


}


export class Programmer extends Employee{

  getIncome(){
    return this.sal + this.comm+1500
  }

}

export class Manager extends Employee{

  getIncome(){
    return this.sal + this.comm +5000
  }
}

export class Tester extends Employee{

  getIncome(){
    return this.sal + this.comm +800
  }
}

export class Fronter extends Employee{

}
````
