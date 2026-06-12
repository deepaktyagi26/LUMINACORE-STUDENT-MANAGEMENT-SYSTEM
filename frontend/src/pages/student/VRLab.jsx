import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Orbit, Compass, RotateCw, Zap, Info } from 'lucide-react';

const VRLab = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [subject, setSubject] = useState('physics'); // 'physics', 'chemistry', 'biology'
  const [simSpeed, setSimSpeed] = useState(1); // multiplier
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  
  // Refs for tracking states inside Three.js tickers to bypass React closure limits
  const subjectRef = useRef(subject);
  const isPlayingRef = useRef(isPlaying);
  const simSpeedRef = useRef(simSpeed);

  // Sync state variables to refs
  useEffect(() => {
    subjectRef.current = subject;
  }, [subject]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simSpeedRef.current = simSpeed;
  }, [simSpeed]);

  // Refs for animation loop variables to prevent page re-instantiation
  const requestRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const threeGroupRef = useRef(null); // Container for all current meshes

  // Dynamically load Three.js and OrbitControls
  useEffect(() => {
    let active = true;
    
    const loadScripts = async () => {
      if (window.THREE) {
        if (active) initThree();
        return;
      }

      try {
        const threeScript = document.createElement('script');
        threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        threeScript.async = true;
        document.head.appendChild(threeScript);

        await new Promise((resolve) => {
          threeScript.onload = resolve;
        });

        const controlsScript = document.createElement('script');
        controlsScript.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js';
        controlsScript.async = true;
        document.head.appendChild(controlsScript);

        await new Promise((resolve) => {
          controlsScript.onload = resolve;
        });

        if (active) initThree();
      } catch (err) {
        console.error('Failed to load Three.js libraries', err);
      }
    };

    loadScripts();

    return () => {
      active = false;
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (rendererRef.current) rendererRef.current.dispose();
    };
  }, []);

  // Subject change effect to rebuild the 3D meshes
  useEffect(() => {
    if (!loading && sceneRef.current) {
      buildSceneContent();
    }
  }, [subject, loading]);

  const initThree = () => {
    const THREE = window.THREE;
    if (!THREE || !canvasRef.current || !containerRef.current) return;

    // 1. Setup Scene, Camera, Renderer
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // dark slate blue
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 5, 12);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // 2. Add OrbitControls
    if (window.THREE.OrbitControls) {
      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.maxDistance = 30;
      controls.minDistance = 3;
      controlsRef.current = controls;
    }

    // 3. Add Ambient and Directional Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1.2, 50);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);

    // 4. Create main group for meshes
    const group = new THREE.Group();
    scene.add(group);
    threeGroupRef.current = group;

    setLoading(false);
    buildSceneContent();

    // 5. Start Animation Loop
    let clock = new THREE.Clock();
    
    const tick = () => {
      const delta = clock.getDelta();
      
      if (isPlayingRef.current && threeGroupRef.current) {
        animateScene(delta);
      }

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Render loop
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        const renderWidth = containerRef.current.clientWidth;
        const renderHeight = containerRef.current.clientHeight || 500;

        rendererRef.current.setScissorTest(false);
        rendererRef.current.setViewport(0, 0, renderWidth, renderHeight);
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      requestRef.current = requestAnimationFrame(tick);
    };

    tick();

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 500;

      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();

      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
  };

  // Rebuild meshes inside threeGroupRef depending on subject selection
  const buildSceneContent = () => {
    const THREE = window.THREE;
    const group = threeGroupRef.current;
    const currentSub = subjectRef.current;
    if (!THREE || !group) return;

    // Clear previous models
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
    }

    if (currentSub === 'physics') {
      // Setup Solar System Experiment
      
      // Sun (Central Glowing Sphere)
      const sunGeo = new THREE.SphereGeometry(1.5, 32, 32);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b }); // amber yellow
      const sun = new THREE.Mesh(sunGeo, sunMat);
      sun.name = 'sun';
      group.add(sun);

      // Add a corona/glow effect
      const glowGeo = new THREE.SphereGeometry(1.7, 16, 16);
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.15 });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      group.add(glow);

      // Orbiting planets (Earth, Mars, Jupiter)
      const planetsData = [
        { name: 'Earth', radius: 0.5, color: 0x3b82f6, dist: 4, speed: 0.8 },
        { name: 'Mars', radius: 0.4, color: 0xef4444, dist: 6, speed: 0.5 },
        { name: 'Jupiter', radius: 0.8, color: 0xf59e0b, dist: 8.5, speed: 0.3 }
      ];

      planetsData.forEach(p => {
        // Orbit line
        const ringGeo = new THREE.RingGeometry(p.dist - 0.05, p.dist + 0.05, 64);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);

        // Planet mesh
        const planetGeo = new THREE.SphereGeometry(p.radius, 16, 16);
        const planetMat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.6, metalness: 0.1 });
        const planet = new THREE.Mesh(planetGeo, planetMat);
        
        planet.name = p.name;
        // Store custom orbit properties
        planet.userData = { angle: Math.random() * 10, dist: p.dist, speed: p.speed };
        group.add(planet);
      });

    } else if (currentSub === 'chemistry') {
      // Setup Water Molecule (H2O) Structure
      
      // Oxygen (Red Central Sphere)
      const oGeo = new THREE.SphereGeometry(1.2, 32, 32);
      const oMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
      const oxygen = new THREE.Mesh(oGeo, oMat);
      oxygen.position.set(0, 0, 0);
      group.add(oxygen);

      // Hydrogen 1 (White Sphere)
      const h1Geo = new THREE.SphereGeometry(0.7, 16, 16);
      const hMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      const h1 = new THREE.Mesh(h1Geo, hMat);
      h1.position.set(-1.8, 1.2, 0);
      h1.name = 'h1';
      group.add(h1);

      // Hydrogen 2 (White Sphere)
      const h2 = new THREE.Mesh(h1Geo, hMat);
      h2.position.set(1.8, 1.2, 0);
      h2.name = 'h2';
      group.add(h2);

      // Chemical Bonds (Cylinders)
      const bondGeo = new THREE.CylinderGeometry(0.18, 0.18, 2.0, 16);
      const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.4 });
      
      const bond1 = new THREE.Mesh(bondGeo, bondMat);
      bond1.name = 'bond1';
      bond1.position.set(-0.9, 0.6, 0);
      bond1.rotation.z = Math.PI / 3.5;
      group.add(bond1);

      const bond2 = new THREE.Mesh(bondGeo, bondMat);
      bond2.name = 'bond2';
      bond2.position.set(0.9, 0.6, 0);
      bond2.rotation.z = -Math.PI / 3.5;
      group.add(bond2);

    } else if (currentSub === 'biology') {
      // Setup Human Beating Heart Model (Abstract representation)
      const heartGeo = new THREE.SphereGeometry(1.6, 32, 32);
      const heartMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.2 }); // Dark amber red
      
      const mainHeart = new THREE.Mesh(heartGeo, heartMat);
      mainHeart.name = 'heart';
      mainHeart.scale.set(1, 1.2, 0.9);
      group.add(mainHeart);

      // Left Auricle (Tube)
      const tubeGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.5, 16);
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 }); // Blue for deoxygenated blood
      const leftAuricle = new THREE.Mesh(tubeGeo, tubeMat);
      leftAuricle.position.set(-0.6, 1.3, 0.3);
      leftAuricle.rotation.z = Math.PI / 6;
      group.add(leftAuricle);

      // Aorta (Red Arch Tube)
      const aortaMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
      const aorta = new THREE.Mesh(tubeGeo, aortaMat);
      aorta.position.set(0.6, 1.5, -0.3);
      aorta.rotation.z = -Math.PI / 8;
      group.add(aorta);
      
      // Capillaries/vessels
      const capillaryGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 8);
      const capillaryMat = new THREE.MeshStandardMaterial({ color: 0xd97706 });
      
      const cap1 = new THREE.Mesh(capillaryGeo, capillaryMat);
      cap1.position.set(0.2, 0.2, 1.4);
      cap1.rotation.set(Math.PI / 3, 0, Math.PI / 6);
      group.add(cap1);

      const cap2 = new THREE.Mesh(capillaryGeo, capillaryMat);
      cap2.position.set(-0.4, -0.3, 1.3);
      cap2.rotation.set(Math.PI / 4, Math.PI / 6, 0);
      group.add(cap2);
    }
  };

  // Run animations inside scene tickers
  const animateScene = (delta) => {
    const group = threeGroupRef.current;
    const currentSub = subjectRef.current;
    if (!group) return;

    const baseSpeed = delta * simSpeedRef.current;

    if (currentSub === 'physics') {
      // Orbit planets around Sun
      group.children.forEach(child => {
        if (child.userData && child.userData.dist) {
          child.userData.angle += baseSpeed * child.userData.speed * 0.8;
          child.position.x = Math.cos(child.userData.angle) * child.userData.dist;
          child.position.z = Math.sin(child.userData.angle) * child.userData.dist;
          child.rotation.y += baseSpeed * 2;
        } else if (child.name === 'sun') {
          child.rotation.y += baseSpeed * 0.1;
        }
      });
    } else if (currentSub === 'chemistry') {
      // Animate bonds bouncing or molecules vibrating
      const time = Date.now() * 0.003 * simSpeedRef.current;
      group.children.forEach(child => {
        // Vibrate Hydrogen atoms and bonds accordingly
        if (child.name === 'h1') {
          child.position.y = 1.2 + Math.sin(time) * 0.08;
          child.position.x = -1.8 + Math.cos(time * 0.8) * 0.06;
        } else if (child.name === 'h2') {
          child.position.y = 1.2 + Math.sin(time + 1.5) * 0.08;
          child.position.x = 1.8 + Math.cos(time * 0.8 + 1.5) * 0.06;
        }
      });
      // Spin the entire molecule
      group.rotation.y += baseSpeed * 0.4;
      group.rotation.x = Math.sin(time * 0.1) * 0.15;
    } else if (currentSub === 'biology') {
      // Simulate Heart Beat scaling
      const time = Date.now() * 0.005 * simSpeedRef.current;
      const heart = group.children.find(c => c.name === 'heart');
      if (heart) {
        const beatPattern = Math.sin(time) + Math.sin(time * 2) * 0.3;
        const scaleVal = 1.0 + Math.max(0, beatPattern) * 0.09;
        heart.scale.set(scaleVal, scaleVal * 1.2, scaleVal * 0.9);
      }
      group.rotation.y += baseSpeed * 0.4;
    }
  };

  const getExplanation = () => {
    if (subject === 'physics') {
      return {
        title: 'Gravity & Orbital Motion Simulation',
        desc: 'Observe Newton\'s law of universal gravitation in action. The gravitational pull of the high-mass central star (Sun) bends the linear path of lighter planets into an elliptical orbit. Drag the Speed slider to see Kepler\'s laws of planetary orbits acceleration.',
        facts: [
          'The closer a planet is to the Sun, the faster it orbits.',
          'Orbital energy balance: Balance between kinetic (forward) speed and potential (gravity) pull keeps planets in stable path.',
          'Decay: If linear speed was zero, the planet would crash directly into the star.'
        ]
      };
    } else if (subject === 'chemistry') {
      return {
        title: 'Water Molecule Bond Anatomy (H₂O)',
        desc: 'A water molecule is composed of one Oxygen atom and two Hydrogen atoms. Since Oxygen has higher electronegativity, the chemical covalent bonds share electrons unequally, making water a highly polar molecule with a dipole moment.',
        facts: [
          'Bond Angle: The molecular geometry is bent at an angle of 104.5 degrees due to electron repulsion.',
          'Hydrogen Bonding: High polarity creates weak intermolecular force attractions between water molecules.',
          'Universal Solvent: Polar fields allow splitting ionic solutes easily, making water vital for biochemical reactions.'
        ]
      };
    } else {
      return {
        title: 'Cardiovascular Muscular Pump (Heart)',
        desc: 'The human heart contracts rhythmically to pump blood throughout the body. Observe the rhythmic systole (contraction) and diastole (relaxation) pulsing of cardiac muscles. Left side chambers pump oxygenated blood; right side chambers receive oxygen-poor venous blood.',
        facts: [
          'Heart Rate: A healthy heart beats around 72 times per minute on average.',
          'Pacemaker (SA Node): Heartbeats are initiated by electrical impulses generated by a specialized cluster of cells.',
          'Dual Circuit: Pulmonary loop sends blood to lungs; Systemic loop delivers nutrients to body tissues.'
        ]
      };
    }
  };

  const exp = getExplanation();

  return (
    <div>
      <div className="page-header">
        <h1>3D Virtual Laboratory</h1>
        <p>Interact with real-time 3D scientific simulations directly in your browser</p>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1.8fr 1fr', gap: '24px' }}>
        
        {/* WebGL 3D Canvas Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div 
            ref={containerRef}
            className="glass-card" 
            style={{ 
              padding: 0, 
              overflow: 'hidden', 
              position: 'relative', 
              height: '500px', 
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {loading && (
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', zIndex: 10 }}>
                <div className="spinner" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Loading 3D Laboratory Engine...</p>
              </div>
            )}
            
            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

            {/* Float Canvas Controllers */}
            <div style={{ position: 'absolute', bottom: '16px', left: '16px', right: '16px', display: 'flex', justifyContent: 'space-between', zIndex: 5, pointerEvents: 'none' }}>
              
              {/* Interaction instructions */}
              <div style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '8px 16px', pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={14} style={{ color: 'var(--accent-blue)' }} />
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>Drag to Rotate | Scroll to Zoom</span>
              </div>
            </div>

            {/* Subject Indicator Badge */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: subject === 'physics' ? 'var(--accent-blue)' : subject === 'chemistry' ? 'var(--accent-red)' : 'var(--accent-green)' }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                {subject} Lab Active
              </span>
            </div>
          </div>

          {/* Quick Simulation controls bar */}
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '16px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="btn btn-secondary btn-sm"
                style={{ minWidth: '80px', height: '36px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button 
                onClick={buildSceneContent}
                title="Reset simulation parameters"
                className="btn btn-secondary btn-sm"
                style={{ padding: '8px', height: '36px', width: '36px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <RotateCw size={14} />
              </button>
            </div>

            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.06)', height: '24px' }} />

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Zap size={15} style={{ color: 'var(--text-muted)' }} />
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', minWidth: '95px' }}>Simulation Speed</label>
              <input 
                type="range" 
                min="0.1" 
                max="3.0" 
                step="0.1"
                value={simSpeed} 
                onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                style={{ flex: 1, height: '4px', background: 'var(--border)', outline: 'none', borderRadius: '2px', appearance: 'none', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--text-muted)', minWidth: '30px' }}>{simSpeed.toFixed(1)}x</span>
            </div>
          </div>

        </div>

        {/* Console control sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Select Experiment Subject */}
          <div className="glass-card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Orbit size={18} style={{ color: 'var(--accent-blue)' }} /> Select Lab Subject
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { id: 'physics', label: 'Physics - Solar Gravitational System', icon: '🌌', color: 'var(--accent-blue)' },
                { id: 'chemistry', label: 'Chemistry - H₂O Covalent Bonds', icon: '🧪', color: 'var(--accent-red)' },
                { id: 'biology', label: 'Biology - Human Cardiovascular Beating', icon: '❤️', color: 'var(--accent-green)' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setSubject(sub.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: subject === sub.id ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.01)',
                    border: subject === sub.id ? `1px solid ${sub.color}` : '1px solid rgba(255,255,255,0.05)',
                    color: subject === sub.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    textAlign: 'left',
                    fontWeight: 600,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (subject !== sub.id) e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }}
                  onMouseLeave={(e) => {
                    if (subject !== sub.id) e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{sub.icon}</span>
                  <span style={{ flex: 1 }}>{sub.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Explanation panel */}
          <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={18} style={{ color: 'var(--accent-green)' }} /> {exp.title}
            </h3>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '16px' }}>
              {exp.desc}
            </p>

            <h4 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, marginBottom: '10px' }}>
              Scientific Learning Facts:
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '16px', margin: 0 }}>
              {exp.facts.map((fact, idx) => (
                <li key={idx} style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {fact}
                </li>
              ))}
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
};

export default VRLab;
