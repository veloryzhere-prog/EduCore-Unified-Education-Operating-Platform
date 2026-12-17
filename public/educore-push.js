self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{}}catch{}
 event.waitUntil(self.registration.showNotification('EduCore reminder',{body:'A class is coming up. Open EduCore to check your schedule.',tag:typeof data.tag==='string'?data.tag:'educore-reminder',data:{path:'/notifications'}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{
  for(const client of clients){if(new URL(client.url).origin===self.location.origin){await client.navigate('/notifications');return client.focus()}}
  return self.clients.openWindow('/notifications');
 }));
});
