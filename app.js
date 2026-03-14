let mapGlobal, mapDriver, driverMarker, watchId
let taxis=[], trips=[]
let startTime, distance=0, lastPos, fare=0

let pricing={ base:5, km:2, min:0.5 }

function showScreen(id){
document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"))
document.getElementById(id).classList.add("active")
}

function initMaps(){
mapGlobal=L.map("mapGlobal").setView([20,0],2)
mapDriver=L.map("mapDriver").setView([20,0],2)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapGlobal)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapDriver)
}
initMaps()

function driverOnline(){
watchId=navigator.geolocation.watchPosition(pos=>{
let lat=pos.coords.latitude
let lng=pos.coords.longitude
if(!driverMarker){
driverMarker=L.marker([lat,lng]).addTo(mapDriver)
}else{
driverMarker.setLatLng([lat,lng])
}
mapDriver.panTo([lat,lng])
taxis=[{lat,lng}]
renderTaxis()
})
}

function renderTaxis(){
let html=""
taxis.forEach(t=>{
L.marker([t.lat,t.lng]).addTo(mapGlobal)
html+=`<div class="card">Taxi ${t.lat.toFixed(3)}, ${t.lng.toFixed(3)}</div>`
})
document.getElementById("taxiList").innerHTML=html
}

function requestRide(){
let pickup=document.getElementById("pickup").value
let dest=document.getElementById("destination").value
let ride={ pickup, dest, status:"waiting" }
trips.push(ride)
document.getElementById("rideStatus").innerText="Taxi requested"
renderAdmin()
}

function startTrip(){
startTime=Date.now()
distance=0
navigator.geolocation.watchPosition(updateTrip)
}

function updateTrip(pos){
let lat=pos.coords.latitude
let lng=pos.coords.longitude
if(lastPos){ distance+=calcDistance(lastPos.lat,lastPos.lng,lat,lng) }
lastPos={lat,lng}
updateFare()
}

function updateFare(){
let minutes=Math.floor((Date.now()-startTime)/60000)
fare=pricing.base+(distance*pricing.km)+(minutes*pricing.min)
document.getElementById("fare").innerText="$"+fare.toFixed(2)
document.getElementById("distance").innerText=distance.toFixed(2)
document.getElementById("time").innerText=minutes
}

function calcDistance(a,b,c,d){
const R=6371
const dLat=(c-a)*Math.PI/180
const dLon=(d-b)*Math.PI/180
const aa=Math.sin(dLat/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(dLon/2)**2
const cc=2*Math.atan2(Math.sqrt(aa),Math.sqrt(1-aa))
return R*cc
}

function endTrip(){
trips.push({ fare, distance, date:new Date() })
renderAdmin()
}

function renderAdmin(){
let html=""
trips.forEach(t=>{
html+=`<div class="card">Trip $${t.fare||"-"}</div>`
})
document.getElementById("trips").innerHTML=html
document.getElementById("stats").innerText="Trips: "+trips.length
}

function savePricing(){
pricing.base=parseFloat(document.getElementById("baseFare").value)
pricing.km=parseFloat(document.getElementById("kmFare").value)
pricing.min=parseFloat(document.getElementById("minFare").value)
alert("Pricing updated")
}

function shareTrip(){
let msg="Taxi trip $"+fare
window.open("https://wa.me/?text="+encodeURIComponent(msg))
}

function sos(){
navigator.geolocation.getCurrentPosition(pos=>{
let lat=pos.coords.latitude
let lng=pos.coords.longitude
let msg="SOS https://maps.google.com/?q="+lat+","+lng
window.open("https://wa.me/?text="+encodeURIComponent(msg))
})
}