import {WebSocket,WebSocketServer} from 'ws';

export function installGateway(server,lab,cfg){
 const wss=new WebSocketServer({noServer:true,maxPayload:8*1024*1024,perMessageDeflate:false,handleProtocols:p=>p.has('binary')?'binary':false});
 const viewers=new Map(), reserving=new Set();
 const deny=(socket,code=403)=>{if(!socket.destroyed)socket.end('HTTP/1.1 '+code+' Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')};
 const closePair=(id)=>{const v=viewers.get(id);if(v)v.close();};
 const onUpgrade=async(req,socket,head)=>{
  if(req.url.startsWith('/sheet/'))return; // handled by the interactive sheet host
  socket.on('error',()=>{});
  let parsed;try{parsed=new URL(req.url,cfg.api)}catch{return deny(socket,400)}
  const match=parsed.pathname.match(/^\/viewer\/([0-9a-f-]+)$/i);
  if(!match||!cfg.remote||req.headers.origin!==cfg.origin)return deny(socket);
  const id=match[1];
  if(viewers.has(id)||reserving.has(id))return deny(socket,409);
  reserving.add(id);
  try{
   const grant=await lab.consumeTicket(id,parsed.searchParams.get('ticket'));
   if(!grant||socket.destroyed)return deny(socket);
   wss.handleUpgrade(req,socket,head,client=>{
    const upstream=new WebSocket(cfg.upstream,['binary'],{maxPayload:8*1024*1024,handshakeTimeout:8000,perMessageDeflate:false});
    let ended=false, timer, queue=[],queuedBytes=0;
    const close=()=>{if(ended)return;ended=true;clearInterval(timer);queue=[];viewers.delete(id);try{client.terminate()}catch{}try{upstream.terminate()}catch{}void lab.systemEvent(id,grant.user_id,'viewer_disconnected').catch(()=>{});};
    viewers.set(id,{close,user:grant.user_id});
    const send=(to,data,isBinary)=>{if(ended||to.readyState!==WebSocket.OPEN||to.bufferedAmount>8*1024*1024)return close();to.send(data,{binary:isBinary},e=>{if(e)close()})};
    client.on('message',(data,isBinary)=>{
     if(!isBinary)return close();
     if(upstream.readyState===WebSocket.CONNECTING){queuedBytes+=data.length;if(queuedBytes>1024*1024)return close();queue.push(data);}
     else send(upstream,data,true);
    });
    upstream.on('open',()=>{for(const data of queue)send(upstream,data,true);queue=[];queuedBytes=0;void lab.systemEvent(id,grant.user_id,'viewer_connected').catch(()=>{});});
    upstream.on('message',(data,isBinary)=>{if(!isBinary)return close();send(client,data,true)});
    for(const ws of [client,upstream]){ws.on('close',close);ws.on('error',close);}
    let checking=false;timer=setInterval(async()=>{if(checking||ended)return;checking=true;try{if(!await lab.viewerAllowed(id,grant.user_id))close()}catch{close()}finally{checking=false}},3000);
    timer.unref?.();
   });
  }catch{return deny(socket,503)}finally{reserving.delete(id)}
 };
 server.on('upgrade',onUpgrade);
 return {closePair,closeAllForUser:user=>{for(const [id,v] of viewers)if(v.user===user)closePair(id)},has:(id)=>viewers.has(id)||reserving.has(id),closeAll:()=>{for(const id of viewers.keys())closePair(id);server.off('upgrade',onUpgrade);wss.close()}};
}
