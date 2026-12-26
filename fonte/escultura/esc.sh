cd "$(dirname "$0")"; for i in 0 1 2 3; do PT=$i/4 node escultor.js B base.json x > /dev/null & done; wait; node escultor.js junta base.json novo.glb && cp ../app/novo.glb ../app/boneco.glb
