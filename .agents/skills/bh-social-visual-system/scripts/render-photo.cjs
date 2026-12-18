// Local composition only. Keep artwork and campaign inputs outside this skill.
const {createCanvas, loadImage, GlobalFonts} = require('@napi-rs/canvas')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const [, , file, output] = process.argv
assert(file && output, 'Usage: node render-photo.cjs brief.json output-folder')
const config = JSON.parse(fs.readFileSync(file, 'utf8'))
const asset = name => path.resolve(path.dirname(file), name)
const cream = '#F5F3EE', ink = '#2B3A3A', white = '#fff'
for (const weight of ['Medium', 'Bold']) {
  assert(GlobalFonts.registerFromPath(asset('Quicksand-'+weight+'.ttf'), weight+'Q'),
    'Missing Quicksand '+weight)
}

async function render(mode) {
  const opts = config[mode] || {}
  const tall = mode === 'vertical'
  const height = tall ? 1920 : 1350
  const edge = tall ? 250 : 80
  const canvas = createCanvas(1080, height)
  const ctx = canvas.getContext('2d')
  const photo = await loadImage(asset(opts.photo || config.photo))
  const [fx,fy] = opts.focus || [.5,.5]
  assert([fx,fy].every(v=>v>=0 && v<=1), 'Crop fractions must be 0..1')
  const scale = Math.max(1080/photo.width, height/photo.height)
  const w = photo.width*scale, h = photo.height*scale
  ctx.drawImage(photo,(1080-w)*fx,(height-h)*fy,w,h)
  function fade(start,end,color,stops) {
    const g = ctx.createLinearGradient(0,start,0,end)
    for(const [at,alpha] of stops) g.addColorStop(at,color+alpha)
    ctx.fillStyle=g
    ctx.fillRect(0,0,1080,height)
  }
  const corner = opts.corner || 'bottom-right'
  assert(/^(top|bottom)-(left|right)$/.test(corner),'Use a corner logo')
  const top = corner.startsWith('top'), left = corner.endsWith('left')
  const dark = opts.top==='dark'
  const logo = await loadImage(asset(config.logo))
  const lw=255, lh=Math.round(lw*logo.height/logo.width)
  const mark = createCanvas(lw,lh), m=mark.getContext('2d')
  m.drawImage(logo,0,0,lw,lh)
  if(!top || dark) {
    m.globalCompositeOperation='source-in'
    m.fillStyle=white
    m.fillRect(0,0,lw,lh)
  }
  const boxes=[]
  function reserve(label,x,y,width,h) {
    assert(x>=80 && x+width<=1000 && y>=edge && y+h<=height-edge,
      mode+' outside safe area: '+label)
    for(const r of boxes) assert(x+width+8<=r.x || r.right+8<=x ||
      y+h+8<=r.y || r.bottom+8<=y, mode+' collision: '+r.label+' / '+label)
    boxes.push({label,x,y,right:x+width,bottom:y+h})
  }
  const lines = opts.headline || config.headline
  const sizes = opts.sizes || config.sizes
  const normalize = a=>a.join(' ').replace(/\s+/g,' ').trim()
  assert.equal(normalize(lines),normalize(config.headline),'Copy changed in reflow')
  assert(lines.length && lines.length===sizes.length && sizes.every(s=>s>0))
  const base = height-edge-100-(tall?70:0)
  let y = edge+(top?lh+42:10)
  const titleEnd = y+sizes.reduce((s,n)=>s+n*1.08,0)
  const tone = opts.top || 'cream'
  assert(['dark','cream','sky'].includes(tone))
  fade(0,titleEnd+110,dark?'#09221d':cream,
    [[0,dark?'cb':'eb'],[.66,tone==='sky'?'48':dark?'ad':'d9'],[1,'00']])
  fade(height,base-(config.support?505:370),'#072d24',
    [[0,'e6'],[.50,'da'],[.74,'b6'],[1,'00']])
  function text(str,x,baseline,size,color,bold=true) {
    ctx.font=size+'px '+(bold?'BoldQ':'MediumQ')
    const t=ctx.measureText(str)
    reserve(str,x,baseline-t.actualBoundingBoxAscent,Math.max(t.width,t.actualBoundingBoxRight),
      t.actualBoundingBoxAscent+t.actualBoundingBoxDescent)
    ctx.fillStyle=color
    ctx.fillText(str,x,baseline)
  }
  lines.forEach((line,i)=>{
    const n=sizes[i]
    text(line,84,y+n*.84,n,dark?white:i===lines.length-1?'#163f34':ink)
    y+=n*1.08
  })
  const invite=config.invitation || []
  assert(invite.length<=2,'Recompose long invitations')
  if(config.support) text(config.support,84,base-84-invite.length*72,opts.supportSize||46,white,false)
  invite.forEach((line,i)=>text(line,84,base-68-(invite.length-1-i)*72,
    i===invite.length-1?58:43,white,i===invite.length-1))
  if(config.cta) {
    ctx.font='37px BoldQ'
    const width=Math.ceil(ctx.measureText(config.cta).width)+136
    const x=left&&!top?996-width:84
    reserve('CTA',x,base,width,88)
    ctx.fillStyle=cream
    ctx.beginPath();ctx.roundRect(x,base,width,88,44);ctx.fill()
    ctx.fillStyle=ink;ctx.fillText(config.cta,x+36,base+57)
    const a=x+width-40
    ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(a-30,base+44);ctx.lineTo(a,base+44)
    ctx.moveTo(a-12,base+32);ctx.lineTo(a,base+44);ctx.lineTo(a-12,base+56);ctx.stroke()
  }
  const lx=left?84:996-lw, ly=top?edge:base+44-lh/2
  reserve('logo',lx,ly,lw,lh)
  ctx.drawImage(mark,lx,ly)
  return canvas
}
async function main(){
  const pair=await Promise.all(['feed','vertical'].map(render))
  fs.mkdirSync(output,{recursive:true})
  const proof=createCanvas(740,640), p=proof.getContext('2d')
  pair.forEach((c,i)=>{
    fs.writeFileSync(path.join(output,i?'vertical.png':'feed.png'),c.toBuffer('image/png'))
    p.drawImage(c,i*380,0,360,c.height/3)
  })
  fs.writeFileSync(path.join(output,'proof.png'),proof.toBuffer('image/png'))
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
