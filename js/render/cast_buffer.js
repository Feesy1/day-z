// A character uses one indexed mesh, plus a small foreground pass
// when a blow crosses Alex. Each pass reuses its UVs and index buffer.
// Only the live positions go to the GPU while the pose changes.
(function(global){
  'use strict';
  const M=global.DayZMotion;
  const {min,max,cos,sin}=Math;
  const maxVertices=2688;
  function geometry(capacity=maxVertices){
    const T=global.THREE,g=new T.BufferGeometry();
    function attribute(n,Type=Float32Array){
      return new T.BufferAttribute(new Type(n*capacity),n===3&&Type===Uint16Array?1:n).setUsage(T.DynamicDrawUsage);
    }
    g.setAttribute('position',attribute(3));g.setAttribute('uv',attribute(2));g.setIndex(attribute(3,Uint16Array));
    const data=g.userData;
    data.slots=new Array(48);
    data.layers=new Int32Array(48);
    data.mirror=new Uint16Array(192*4);
    data.fitted=true;data.len=-1;
    return g;
  }
  function updateBuffer(g,r,nodes){
    const data=g.userData;
    data.paint=nodes;data.pieces=r.pieces;
    g.name=r.key;
    if(global.SpineWebGL?.renderer?.isCanvasStage){data.len=-1;return;}
    const pos=g.attributes.position,uv=g.attributes.uv,indices=g.index;
    const {slots,layers,mirror}=data;
    const v=pos.array,q=uv.array,j=indices.array;
    let n=0,ix=0,ref=0,changed=nodes.length!==data.len;
    for(let i=0;i<nodes.length;i++){
      const row=nodes[i],m=row.mesh,b=r.pieces[row[0]];
      const first=m?m.first:0,last=m?m.last:1;
      const key=m?first*64+last:row.bend?-1:0;
      if(slots[i]!==b||key!==layers[i]){
        slots[i]=b;layers[i]=key;changed=true;
      }
    }
    data.len=nodes.length;
    function strip(at,length,chip){
      const u=chip[0],w=chip[1],end=at+length*2;
      for(let k=at;k<end;k++){q[k*2]=u;q[k*2+1]=w;}
      for(let k=at;k<end-2;k+=2){
        j[ix++]=k;j[ix++]=k+2;j[ix++]=k+1;
        j[ix++]=k+2;j[ix++]=k+3;j[ix++]=k+1;
      }
    }
    function reflect(start,rows,step,stride=2){
      for(let k=0;k<rows-1;k+=step){
        const a=start+k*stride,b=start+min(k+step,rows-1)*stride;
        mirror[ref++]=a;mirror[ref++]=a+stride-1;mirror[ref++]=b;mirror[ref++]=b+stride-1;
      }
    }
    for(let i=0;i<nodes.length;i++){
      const row=nodes[i],m=row.mesh,b=slots[i],rect=b.uv;
      if(row.bend){
        const {cut,shape,st}=b.strip;
        const {amount,shift}=row.bend;
        const x=row[1],y=-row[2],a=row[3],c=cos(a),s=sin(a);
        // Texture and shape share the same column at each hinge.
        // The middle two columns distribute the fold across the leather.
        for(let l=0;l<=4;l++){
          const local=cut[l],dy=shape[l]*amount+shift;
          const bottom=b.y1+dy,top=b.y0+dy;
          const a0=x+c*local,b0=y-s*local,at=n*3;
          v[at]=a0-s*top;v[at+1]=b0-c*top;
          v[at+3]=a0-s*bottom;v[at+4]=b0-c*bottom;
          if(changed){
            const uvx=rect[0]+(rect[2]-rect[0])*st[l],k=n*2;
            q[k]=q[k+2]=uvx;q[k+1]=rect[1];q[k+3]=rect[3];
            if(l<4){
              j[ix++]=n;j[ix++]=n+1;j[ix++]=n+2;
              j[ix++]=n+1;j[ix++]=n+3;j[ix++]=n+2;
              mirror[ref++]=n;mirror[ref++]=n+2;mirror[ref++]=n+1;mirror[ref++]=n+3;
            }
          }
          n+=2;
        }
        continue;
      }
      if(!m){
        const x=row[1],y=-row[2],a=row[3],c=cos(a),s=sin(a);
        const x0=c*b.x0,x1=c*b.x1,y0=s*b.y0,y1=s*b.y1;
        const u0=s*b.x0,u1=s*b.x1,v0=c*b.y0,v1=c*b.y1;
        const j0=n*3;
        v[j0]=x+x0-y0;v[j0+1]=y-u0-v0;
        v[j0+3]=x+x1-y0;v[j0+4]=y-u1-v0;
        v[j0+6]=x+x0-y1;v[j0+7]=y-u0-v1;
        v[j0+9]=x+x1-y1;v[j0+10]=y-u1-v1;
        if(changed){
          const k=n*2;
          q[k]=rect[0];q[k+1]=rect[1];q[k+2]=rect[2];q[k+3]=rect[1];
          q[k+4]=rect[0];q[k+5]=rect[3];q[k+6]=rect[2];q[k+7]=rect[3];
          j[ix++]=n;j[ix++]=n+2;j[ix++]=n+1;
          j[ix++]=n+2;j[ix++]=n+3;j[ix++]=n+1;
          reflect(n,2,1);
        }
        n+=4;
        continue;
      }
      const {points,bands,bind,first,last}=m;
      if(!bind.swatches)bind.swatches=bind.colors.map((_,k)=>[
        rect[0]+(rect[2]-rect[0])*(k+.5)/bind.colors.length,(rect[1]+rect[3])*.5
      ]);
      const count=last-first+1;
      const material=bind.material;
      for(let layer=0;layer<(material?2:6);layer++){
        if(material&&layer===1){
          // A narrow inner crease and a broad outer arc can exchange
          // places on a climbing arm. Intermediate lines across the
          // fabric keep a stripe from sawtoothing on the diagonal.
          const cuts=material.cuts,step=cuts+1,uv=material.cell.uv,map=material.uv;
          const du=uv[2]-uv[0],dv=uv[3]-uv[1];
          if(changed)reflect(n,count,3,step);
          for(let l=first;l<=last;l++){
            const a=l*4,h=l*16+2;
            const x=points[a],y=points[a+1],dx=points[a+2]-x,dy=points[a+3]-y;
            const left=bands[h],diff=bands[h+1]-left;
            for(let u=0;u<=cuts;u++){
              const s=u/cuts,t=left+s*diff;
              v[n*3]=x+dx*t;v[n*3+1]=-y-dy*t;
              if(changed){
                q[n*2]=uv[0]+du*(map[a]+s*(map[a+2]-map[a]));
                q[n*2+1]=uv[1]+dv*(map[a+1]+s*(map[a+3]-map[a+1]));
                if(l!==last&&u<cuts){
                  j[ix++]=n;j[ix++]=n+step;j[ix++]=n+1;
                  j[ix++]=n+step;j[ix++]=n+step+1;j[ix++]=n+1;
                }
              }
              n++;
            }
          }
          continue;
        }
        if(changed){
          strip(n,count,bind.swatches[layer]);
          if(layer===0||layer===3||layer===4)reflect(n,count,3);
        }
        for(let l=first;l<=last;l++){
          const a=l*4,h=l*16+layer*2,idx=n*3;
          const x=points[a],y=points[a+1],dx=points[a+2]-x,dy=points[a+3]-y;
          const left=bands[h],right=bands[h+1];
          v[idx]=x+dx*left;v[idx+1]=-y-dy*left;
          v[idx+3]=x+dx*right;v[idx+4]=-y-dy*right;
          n+=2;
        }
      }
      for(const mark of m.marks){
        const w=mark.xy,k=w.length/2;
        if(changed)strip(n,k/2,bind.swatches[mark.design.col]);
        if(mark.hide){
          v.fill(0,n*3,(n+k)*3);n+=k;
        }else for(let h=0;h<w.length;h+=2){
          v[n*3]=w[h];v[n*3+1]=-w[h+1];n++;
        }
      }
    }
    if(n>pos.count||ref>mirror.length||ix>j.length)throw Error('Cast mesh overflow '+[r.key,n,ref,ix]);
    pos.updateRange.count=n*3;pos.needsUpdate=true;
    if(changed){
      uv.updateRange.count=n*2;uv.needsUpdate=true;
      indices.updateRange.count=ix;indices.needsUpdate=true;
      g.setDrawRange(0,ix);data.mirrorCount=ref/4;
    }
  }
  function update(g,r,nodes){
    if(g.userData.fitted)updateBuffer(g,r,nodes);
    else global.Walker2D.update(g,r,nodes);
  }
  Object.assign(M,{skinGeometry:geometry,updateBuffer:update});
})(window);
