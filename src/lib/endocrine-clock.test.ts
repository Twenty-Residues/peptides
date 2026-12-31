import {test} from "node:test";
import assert from "node:assert/strict";
import {clockTime, collect, describe, nights, signal} from "./endocrine-clock";

test("noon to noon wraps midnight with 48 distinct sample times",()=>{
  assert.deepEqual([0,23,24,47,48].map(clockTime),["12:00","23:30","00:00","11:30","12:00"]);
  assert.equal(new Set(Array.from({length:48},(_,i)=>clockTime(i))).size,48);
  assert.deepEqual(collect(collect([31],25),31),[25,31]);
});

test("the two examples shift the nighttime peak and preserve daily area",()=>{
  const curves=nights.map(n=>Array.from({length:48},(_,i)=>signal(i,n.onset)));
  assert.deepEqual(curves.map(c=>clockTime(c.indexOf(Math.max(...c)))),["00:30","03:30"]);
  assert.deepEqual(nights.map(n=>clockTime(n.onset)),nights.map(n=>n.sleep));
  assert.deepEqual(nights.map(n=>describe(25,n.onset)),["Main peak","Between pulses"]);
  assert.deepEqual(nights.map(n=>describe(31,n.onset)),["Between pulses","Main peak"]);
  const sums=curves.map(c=>c.reduce((a,b)=>a+b,0));
  assert.equal(sums[0],sums[1]);
});
