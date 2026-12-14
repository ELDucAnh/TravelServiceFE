import test from "node:test";
import assert from "node:assert/strict";
import { blank, parsePlan, encodeTrip, decodeTrip, conflicts, optimize, sample, tasks } from "../src/lib/trips.ts";
import { visits } from "../src/data/visits.ts";
import { tripDocument } from "../src/lib/tripPdf.ts";
import pdf from "pdfmake/build/pdfmake.js";
import fonts from "pdfmake/build/vfs_fonts.js";

const places = Object.keys(visits).map((slug, i) => ({slug, id:i+1}));
const stop = (id, time) => ({ id, time, minutes:90, cost:100 });

test("Legacy schedules, private checklist and safe link import", () => {
  const plan = parsePlan({people:3,start:"",days:[[{id:2,time:"10:00",cost:45}]]});
  assert.equal(plan.days[0][0].minutes, 90);
  plan.name = "Đến Thái Lan 🌿";
  plan.checked = [1];
  assert.deepEqual(decodeTrip(encodeTrip(plan)), {...plan,checked:[]});
  assert.throws(()=>decodeTrip(encodeTrip({...plan,days:[[stop(2,"29:60")]]})));
  assert.throws(()=>parsePlan({...plan,days:[[stop(2,""),stop(2,"")]]}));
});

test("Cross-midnight overlap, overnight venue, weekly closure and adjacent visits",()=>{
  const venue = id=>visits[places[id-1].slug];
  const plan = {...blank(),start:"2026-12-14",days:[[stop(7,"12:00"),stop(6,"23:30")],[stop(1,"00:30"),stop(7,"10:30"),stop(2,"12:00")]]};
  const result=conflicts(plan,venue);
  assert.match(result[0][0][0],/đóng cửa ngày/);
  assert.equal(result[0][1].length,1);
  assert.match(result[0][1][0],/Trùng giờ/);
  assert.equal(result[1][0].length,2);
  assert.deepEqual(result[1].slice(1),[[],[]]);
});

test("Shorten a route while preserving departure, prices and slots",()=>{
  const day=[stop(1,"09:00"),stop(5,"11:00"),stop(2,"13:00")];
  day[1].cost=475;
  const result=optimize(day,(a,b)=>Math.abs(a.id-b.id));
  assert.deepEqual(result.map(s=>s.id),[1,2,5]);
  assert.equal(result[2].cost,475);
  assert.equal(result[2].time,"13:00");
  assert.equal(day[1].id,5);
});

test("Templates and real PDF rendering",async()=>{
  for(const n of [3,4,5]){
    const plan=parsePlan(sample(n,places));
    assert.equal(plan.days.length,n);
    const issues=conflicts(plan,id=>visits[places[id-1].slug]);
    assert.deepEqual(issues.flat(2),[]);
    const doc=tripDocument(plan,"Bangkok",[],id=>visits[places[id-1].slug].stop,issues,tasks);
    const bytes=await new Promise(resolve=>pdf.createPdf(doc,undefined,undefined,fonts).getBuffer(resolve));
    assert.equal(bytes.slice(0,4).toString(),"%PDF");
  }
});

