set -e
S=/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/6e8ae3c0-ac95-402b-af8d-4a1abbcd7422/scratch/vp; G=$S/../gates; R=/home/antigravity/Toby0808-mag/spacevanta-web; VP=$R/u-runs/ag/VP/P1/bundle-child-u1-rerun-v01; D=$VP/models
cd $R && python3 - "$D" <<'P'
import json,hashlib,os,sys
d=sys.argv[1]; m=json.load(open(os.path.join(d,'MODEL_MANIFEST.json')))
for e in m['models']:
  b=open(os.path.join(d,e['file']),'rb').read(); e['sha256']=hashlib.sha256(b).hexdigest(); e['bytes']=len(b)
json.dump(m,open(os.path.join(d,'MODEL_MANIFEST.json'),'w'),indent=2,ensure_ascii=False)
P
rm -rf $S/out/raw; mkdir -p $S/out/raw
cd $S && node run_vp.mjs $R $S/out > $S/out/render_stdout.txt 2>&1
python3 analyse.py $S/out/raw $VP
mkdir -p $VP/gates
T=$(mktemp -d); cd $T && git init -q && git config user.email g@l && git config user.name g && mkdir scripts && cp $R/scripts/model_gate.py scripts/ && cp $R/model-gate.json . && git add -A && git commit -qm b && B=$(git rev-parse HEAD) && mkdir -p assets/3d/vp && cp $D/*.glb $D/MODEL_MANIFEST.json assets/3d/vp/ && git add -A && git commit -qm h
{ echo "# Gate A · scripts/model_gate.py（真实脚本，镜像到 assets/3d/vp/ 临时仓库）"; echo "FILES:"; ls -la assets/3d/vp; set +e; python3 scripts/model_gate.py check $B HEAD; echo "EXIT=$?"; } > $VP/gates/gate_a_model_gate.txt 2>&1; cd /; rm -rf $T
cd $G && node run_gate_b.mjs $R $VP/gates/gate_b_gltf_validator.json u-runs/ag/VP
node run_gate_c_vp.mjs $R $VP/gates/gate_c_dual_engine.json | tail -3
cp $S/out/render_run.json $VP/report/render_run.json
echo PIPE_DONE
