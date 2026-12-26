---
title: FunctionPage.ets 代码记录
date: 2026-12-25
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---

> 来源：`entry/src/main/ets/pages/FunctionPage.ets`
> 记录时间：2026-12-25
> 说明：以下为当前 `FunctionPage.ets` 的全部代码，未改动。

````ts
import { print } from '@kit.BasicServicesKit';
import { Type } from '@ohos.arkui.StateManagement';

@Entry
@Component
struct FunctionPage {

  build() {
    Column(){


      Button('函数测试').onClick(()=>{
        // printMyName()
        //
        // let area = getArea(10)
        // console.log('xu',area);

        fn1()
        let ret = fn2(10)
        console.log('xu',ret);
      })

      Button('函数类型').onClick((event: ClickEvent) => {
        let fn: myFunType = printCfg
        fn()

        let fn2:myFunType2 = calcSum
        let ret = fn2(100)
        console.log('xu',ret)
      })

      Button('回调测试').onClick(myBtnClickFun)

    }
    .height('100%')
    .width('100%')
  }
}

//箭头函数，无参数也无返回值，给他取名也只是为了调用它
let fn1 = ()=>{
  console.log('xu','箭头函数》。。。')
}

let myBtnClickFun:myFunType = fn1

let fn2 = (n:number):number =>{

  return 0
}


interface  Car{
  run:()=>void


}


//函数的调用,其实是入栈

//函数的定义
function printMyName() {

  console.log('xu','my name is xu');
  printYourName()
}

function printYourName() {

  console.log('your is yang');
}

//函数可以有默认值，就如b的number=10，调用时就可以只用输入a的值


function getArea(a:number,b:number = 10):number{
  return a*b
}



//也有可选参数：b?:number


//可选参数


function calcSum(n?:number):number{

  if (n == undefined) {
    //throw new Error('计算参数不正确！')
    return -1
  }
  let sum = 0
  for (let i = 0; i <= n; i++) {
    sum+=i;
  }
  return sum
}

//Rest参数
//必须放在参数列表的最后一个位置,不能是中间，也不能是开头
function printNum(a:string, ...nums:number[] ) {
  let res = 0
  for (let n of nums)
    res += n
  return res
}

//可以用一个类型的变量指向这个函数

// class Person{
//
// }
//
// p:Person = new Person()

//函数用函数类型的变量可以去指向它

// p:函数类型=printCfg()    注：通常需要自己去定义

// Type 类型名 = 函数类型       自定义的一个函数类型，相当于一个函数的指针，引用
type myFunType = ()=>void

type myFunType2 = (n?:number)=>void

function printCfg() {
  for (let i = 0; i <  10; i++) {
    for(let j= 1; j <= i; j++){
      console.log(j+"*"+ i +'='+(i*j))
    }

  }
}
````
