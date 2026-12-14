import test from 'node:test'
import assert from 'node:assert/strict'
import { tasks, answer } from '../../../shared/features/journey/tasks.js'
import { paintJob } from './sceneArt.js'

const sprite = {naturalWidth:64,naturalHeight:16}

function pose(frame) {
  const pieces=[]
  const ctx={
    fillRect(...args) { assert(args.every(Number.isFinite)) },
    fillText(name) { assert(!String(name).includes('undefined')) },
    drawImage(image,...args) {
      assert.equal(image,sprite)
      assert(args.every(Number.isFinite))
      pieces.push(args.slice(-4))
    },
  }
  paintJob(ctx,sprite,frame)
  assert.equal(pieces.length,2)
  return pieces
}

for(const id of ['load','factory','delivery','office']) {
  test(id+' · hành động di chuyển nhân vật, không sửa đề hoặc điểm',()=>{
    const shift={id,score:0,tasks:tasks(id,{mastered:{}}),index:0,deadline:4000}
    const task=shift.tasks[0]
    const before=structuredClone(task)
    const start=pose({id,task,choice:null,t:0,waiting:1})
    for(const [choice,ok] of task.valid.entries()) {
      const result=answer(shift,choice,500)
      const frame={id,task,choice:result.choice,ok,waiting:1}
      assert.notDeepEqual(pose({...frame,t:.45}),start)
      pose({...frame,t:1})
      assert.equal(result.score,Number(ok))
      assert(!answer(result,choice,900))
    }
    assert.deepEqual(task,before)
    if(id==='factory') {
      const late=answer(shift,task.valid.indexOf(true),4000)
      assert.equal(late.choice,-1)
      assert.equal(late.score,0)
      pose({id,task,choice:late.choice,expired:true,t:1,waiting:4})
    }
  })
}
