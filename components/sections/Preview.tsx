"use client"

import React, { useRef, useEffect } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/Addons.js';
import { ProductType } from './Catalog';

interface PreviewProps {
  selectedProduct: ProductType;
}

const Preview = ({ selectedProduct }: PreviewProps) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);

  const isMouseDownRef = useRef<boolean>(false);
  const isTouchDownRef = useRef<boolean>(false);
  const touchStartXRef = useRef<number>(0);
  const touchStartRotationXRef = useRef<number>(0);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !selectedProduct) return;

    // Three.js scene setup
    const loader = new GLTFLoader();
    const containerWidth = mount.clientWidth;
    const scene = new THREE.Scene();
    const sceneWidth = Math.min(containerWidth, 1536);
    const sceneHeight = Math.min(window.innerWidth, window.innerHeight);

    scene.rotation.x = THREE.MathUtils.degToRad(60);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(sceneWidth, sceneHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);

    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(75, sceneWidth / sceneHeight, 0.1, 1000);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const directionalLightTop = new THREE.DirectionalLight(0xffffff, 1);
    directionalLightTop.position.set(5, 10, 7.5);
    scene.add(directionalLightTop);

    const directionalLightLeft = new THREE.DirectionalLight(0xffffff, 1);
    directionalLightLeft.position.set(-10, 5, 0);
    scene.add(directionalLightLeft);

    const directionalLightRight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLightRight.position.set(10, 5, 0);
    scene.add(directionalLightRight);

    // Load model
    const loadModel = (modelSrc: string) => {
      loader.load(modelSrc, (gltf) => {
        if (modelRef.current) scene.remove(modelRef.current);

        const model = gltf.scene;
        model.scale.set(1, 1, 1);
        model.position.set(0, 12, -2);
        scene.add(model);

        modelRef.current = model;
      });
    };

    loadModel(selectedProduct.modelSrc);

    camera.position.z = 5;

    // Physics variables
    const gravity = 0.002;
    const bounceFactor = 0.3;
    const groundY = 0;
    let velocityY = 0;
    let isBouncing = false;

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      if (modelRef.current) {
        velocityY -= gravity;
        modelRef.current.position.y += velocityY;

        if (modelRef.current.position.y <= groundY) {
          modelRef.current.position.y = groundY;
          velocityY *= -bounceFactor;
          isBouncing = true;
        } else {
          isBouncing = false;
        }

        if (Math.abs(velocityY) < 0.01 && isBouncing) {
          velocityY = 0;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Event handlers
    const handleMouseMove = (event: MouseEvent) => {
      if (modelRef.current && isMouseDownRef.current) {
        const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        modelRef.current.rotation.y = mouseX * Math.PI;
      }
    };

    const handleMouseDown = () => {
      isMouseDownRef.current = true;
    };

    const handleInteractionEnd = () => {
      isMouseDownRef.current = false;

      // Smoothly rotate back to 0
      const animateRotationBack = () => {
        if (modelRef.current) {
          const rotationY = modelRef.current.rotation.y;
          if (Math.abs(rotationY) > 0.01) {
            modelRef.current.rotation.y -= rotationY * 0.01;
            requestAnimationFrame(animateRotationBack);
          } else {
            modelRef.current.rotation.y = 0;
          }
        }
      };
      animateRotationBack();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (modelRef.current) {
        isTouchDownRef.current = true;
        touchStartXRef.current = event.touches[0].clientX;
        touchStartRotationXRef.current = modelRef.current.rotation.y;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (modelRef.current && isTouchDownRef.current) {
        const touchX = event.touches[0].clientX;
        const deltaX = touchX - touchStartXRef.current;
        modelRef.current.rotation.y = touchStartRotationXRef.current + deltaX * 0.01;
      }
    };

    const handleTouchEnd = () => {
      isTouchDownRef.current = false;
    };

    // Add event listeners
    mount.addEventListener("mousemove", handleMouseMove);
    mount.addEventListener("mousedown", handleMouseDown);
    mount.addEventListener("mouseup", handleInteractionEnd);
    mount.addEventListener("mouseleave", handleInteractionEnd);

    mount.addEventListener("touchstart", handleTouchStart);
    mount.addEventListener("touchmove", handleTouchMove);
    mount.addEventListener("touchend", handleTouchEnd);

    // Cleanup
    return () => {
      if (mount) {
        mount.removeChild(renderer.domElement);

        mount.removeEventListener("mousemove", handleMouseMove);
        mount.removeEventListener("mousedown", handleMouseDown);
        mount.removeEventListener("mouseup", handleInteractionEnd);
        mount.removeEventListener("mouseleave", handleInteractionEnd);

        mount.removeEventListener("touchstart", handleTouchStart);
        mount.removeEventListener("touchmove", handleTouchMove);
        mount.removeEventListener("touchend", handleTouchEnd);
      }
    };
  }, [selectedProduct]);

  return <div ref={mountRef} className="w-full h-[400px] md:h-[800px] pt-8 md:pt-0" />;
};

export default Preview;