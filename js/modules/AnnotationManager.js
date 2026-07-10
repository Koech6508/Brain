/**
 * AnnotationManager - Stores labeled brain regions with camera positions
 * and provides a way to "fly" the camera to any labeled region.
 *
 * Each annotation entry has:
 * - id: unique identifier
 * - label: short display name (e.g. "Brainstem")
 * - position: camera position for this view
 * - target: point the camera should look at
 * - markerPosition: precise 3D point on the surface where the number sits
 * - text: description shown to the user
 */

import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export class AnnotationManager {
    constructor(cameraController, scene, brainModel) {
        this.cameraController = cameraController;
        this.scene = scene;
        this.brainModel = brainModel;
        this.markers = [];

        this.annotations = [
            {
                id: 1,
                label: 'Brainstem',
                position: { x: 0, y: -6.49, z: 0 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: -0.35, y: -1.29, z: -0.48 },
                text: 'The brainstem is the lower part of the brain, continuous with the spinal cord. It controls basic life functions like breathing and heart rate.'
            },
            {
                id: 2,
                label: 'Cerebral Cortex',
                position: { x: -4.49, y: -0.05, z: 5.10 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.26, y: 0.52, z: 1.41 },
                text: 'The cerebral cortex is the outer layer of the brain, responsible for memory, thinking, language, and decision-making.'
            },
            {
                id: 3,
                label: 'Optic Nerve',
                position: { x: 0.45, y: -1.38, z: 0.70 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.54, y: -0.18, z: 0.55 },
                text: 'The optic nerve carries visual information from the eye to the brain, allowing us to see.'
            },
            {
                id: 4,
                label: 'Pons',
                position: { x: 2.01, y: -1.31, z: 1.82 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.08, y: -0.43, z: 0.08 },
                text: 'The pons relays signals between different parts of the brain and plays a role in sleep, breathing, and facial movement.'
            },
            {
                id: 5,
                label: 'Pituitary Gland',
                position: { x: 0.46, y: -1.28, z: 0.76 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.225, y: -0.153, z: 0.284 },
                text: 'The pituitary gland is a small structure that releases hormones controlling growth, metabolism, and other glands throughout the body.'
            }
        ];
    }

    goToAnnotation(id, duration = 1500) {
        const annotation = this.annotations.find(a => a.id === id);
        if (!annotation) {
            console.warn(`No annotation found with id ${id}`);
            return;
        }
        this.cameraController.animateCameraTo(annotation.position, annotation.target, duration);
        console.log(`Flying to: ${annotation.label}`);
        return annotation;
    }

    getAnnotations() {
        return this.annotations;
    }

    initUI() {
        const style = document.createElement('style');
        style.textContent = `
            #annotation-panel {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(20, 24, 38, 0.95);
                border-radius: 10px;
                padding: 16px;
                max-width: 500px;
                width: 90%;
                font-family: sans-serif;
                color: #eee;
                z-index: 1000;
                box-shadow: 0 4px 20px rgba(0,0,0,0.4);
            }
            #annotation-text {
                font-size: 14px;
                line-height: 1.5;
                color: #ccc;
                min-height: 40px;
            }
            #annotation-text .annotation-title {
                display: block;
                font-size: 16px;
                font-weight: bold;
                color: #fff;
                margin-bottom: 6px;
            }
        `;
        document.head.appendChild(style);

        const panel = document.createElement('div');
        panel.id = 'annotation-panel';

        const textBox = document.createElement('div');
        textBox.id = 'annotation-text';
        textBox.style.display = 'none';

        panel.appendChild(textBox);
        document.body.appendChild(panel);

        this.textBox = textBox;
    }

    initMarkers(surfaceRadius = 3.1) {
        this.annotations.forEach((ann) => {
            let markerPos;

            if (ann.markerPosition) {
                markerPos = new THREE.Vector3(ann.markerPosition.x, ann.markerPosition.y, ann.markerPosition.z);
            } else {
                const camPos = new THREE.Vector3(ann.position.x, ann.position.y, ann.position.z);
                const direction = camPos.clone().normalize();
                markerPos = direction.multiplyScalar(surfaceRadius);
            }

            const el = document.createElement('div');
            el.className = 'brain-marker';
            el.textContent = ann.id;
            el.style.cssText = `
                width: 20px;
                height: 20px;
                border-radius: 50%;
                background: rgba(30, 30, 35, 0.55);
                border: 1.5px solid rgba(255, 255, 255, 0.85);
                color: white;
                font-family: sans-serif;
                font-weight: bold;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                pointer-events: auto;
                font-size: 11px;
                box-shadow: 0 0 6px rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(1px);
            `;

            el.addEventListener('click', () => {
                if (this.textBox) {
                    this.textBox.innerHTML = `<span class="annotation-title">${ann.label}</span>${ann.text}`;
                    this.textBox.style.display = 'block';
                }
                this.goToAnnotation(ann.id);
            });

            const markerObject = new CSS2DObject(el);

            const localPos = markerPos.clone();
            this.brainModel.worldToLocal(localPos);
            markerObject.position.copy(localPos);

            this.brainModel.add(markerObject);
            this.markers.push(markerObject);
        });
    }
}
