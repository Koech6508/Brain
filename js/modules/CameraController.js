/**
 * CameraController - Manages camera movement and user interaction
 * 
 * Uses OrbitControls for intuitive 3D navigation.
 * Extensible for custom camera behaviors and animation paths.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class CameraController {
    constructor(camera, domElement) {
        this.camera = camera;
        this.domElement = domElement;
        
        // Initialize OrbitControls
        this.controls = new OrbitControls(this.camera, this.domElement);
        
        // Configure controls
        this.setupControls();
    }
    
    setupControls() {
        // Enable damping for smooth movement
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        
        // Set rotation speed
        this.controls.rotateSpeed = 0.8;
        
        // Set zoom limits
        this.controls.minDistance = 2;
        this.controls.maxDistance = 20;
        
        // Enable panning
        this.controls.enablePan = true;
        this.controls.panSpeed = 0.8;
        
        // Set zoom speed
        this.controls.zoomSpeed = 1.2;
        
        // Constrain vertical rotation
        this.controls.minPolarAngle = 0; // radians
        this.controls.maxPolarAngle = Math.PI; // radians
        
        // Auto-rotate (disabled by default)
        this.controls.autoRotate = false;
        this.controls.autoRotateSpeed = 0.5;
    }
    
    update() {
        this.controls.update();
    }
    
    // Convenience methods for camera manipulation
    
    /**
     * Set the target point the camera looks at
     * @param {THREE.Vector3|Object} target - The point to look at (Vector3 or {x, y, z})
     */
    setTarget(target) {
        if (target.isVector3) {
            this.controls.target.copy(target);
        } else {
            this.controls.target.set(target.x || 0, target.y || 0, target.z || 0);
        }
        this.controls.update();
    }
    
    /**
     * Get the current target
     */
    getTarget() {
        return this.controls.target.clone();
    }
    
    /**
     * Set zoom (distance) limits based on model size
     * @param {number} minDistance - Minimum distance from target
     * @param {number} maxDistance - Maximum distance from target
     */
    setZoomLimits(minDistance, maxDistance) {
        this.controls.minDistance = minDistance;
        this.controls.maxDistance = maxDistance;
    }
    
    enableAutoRotate(enable = true) {
        this.controls.autoRotate = enable;
    }
    
    setAutoRotateSpeed(speed) {
        this.controls.autoRotateSpeed = speed;
    }
    
    resetCamera() {
        this.camera.position.set(0, 0, 5);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }
    
    focusOnPoint(point, distance = 5) {
        // Smoothly move camera to focus on a specific point
        const direction = new THREE.Vector3()
            .subVectors(this.camera.position, point)
            .normalize()
            .multiplyScalar(distance);
        
        this.camera.position.copy(point).add(direction);
        this.controls.target.copy(point);
        this.controls.update();
    }
    
    /**
     * Smoothly animate the camera to a new position and look-at target.
     * Used by the annotation system to "fly" the camera to a labeled region.
     * @param {THREE.Vector3|Object} targetPosition - Where the camera should end up
     * @param {THREE.Vector3|Object} targetLookAt - What point the camera should look at
     * @param {number} duration - Animation duration in milliseconds
     */
    animateCameraTo(targetPosition, targetLookAt, duration = 1000) {
        const startPosition = this.camera.position.clone();
        const startTarget = this.controls.target.clone();

        const endPosition = targetPosition.isVector3
            ? targetPosition
            : new THREE.Vector3(targetPosition.x, targetPosition.y, targetPosition.z);

        const endTarget = targetLookAt.isVector3
            ? targetLookAt
            : new THREE.Vector3(targetLookAt.x, targetLookAt.y, targetLookAt.z);

        const startTime = performance.now();

        // Disable user drag/zoom input while animating so it doesn't fight the transition
        this.controls.enabled = false;

        const easeInOutCubic = (t) => t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const step = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
            const eased = easeInOutCubic(t);

            this.camera.position.lerpVectors(startPosition, endPosition, eased);
            this.controls.target.lerpVectors(startTarget, endTarget, eased);
            this.camera.lookAt(this.controls.target);
            this.controls.update();

            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                this.controls.enabled = true;
            }
        };

        requestAnimationFrame(step);
    }
    
    // Extension point for predefined views
    setView(viewName, distance = 5) {
        const views = {
            front: { position: [0, 0, distance], target: [0, 0, 0], up: [0, 1, 0] },
            back: { position: [0, 0, -distance], target: [0, 0, 0], up: [0, 1, 0] },
            left: { position: [-distance, 0, 0], target: [0, 0, 0], up: [0, 1, 0] },
            right: { position: [distance, 0, 0], target: [0, 0, 0], up: [0, 1, 0] },
            top: { position: [0, distance, 0], target: [0, 0, 0], up: [0, 0, -1] },
            bottom: { position: [0, -distance, 0], target: [0, 0, 0], up: [0, 0, 1] }
        };
        
        if (views[viewName]) {
            const view = views[viewName];
            this.camera.position.set(...view.position);
            this.camera.up.set(...view.up);
            this.controls.target.set(...view.target);
            this.camera.lookAt(...view.target);
            this.controls.update();
        }
    }
}