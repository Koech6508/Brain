/**
 * AnnotationManager - Stores labeled brain regions with camera positions
 * and provides a way to "fly" the camera to any labeled region.
 *
 * Each annotation entry has:
 * - id: unique identifier
 * - label: short display name (e.g. "Brainstem")
 * - position: camera position for this view
 * - target: point the camera should look at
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

        // Test data - only 2 regions for now, more to be added once this works
        this.annotations = [
            {
                id: 1,
                label: 'Brainstem',
                position: { x: 3.55, y: -1.23, z: -2.40 },
                target: { x: 0.10, y: 0.19, z: 0.08 },
                markerPosition: { x: -0.12, y: -1.02, z: -0.40 },
                imageUrl: 'Isolated_organs_images/brainstem.png',
                text: 'The brainstem is the lower part of the brain, continuous with the spinal cord. It controls basic life functions like breathing and heart rate.'
            },
            {
                id: 2,
                label: 'Cerebral Cortex',
                position: { x: -4.49, y: -0.05, z: 5.10 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.26, y: 0.52, z: 1.41 },
                imageUrl: 'Isolated_organs_images/cerebral_cortex.png',
                text: 'The cerebral cortex is the outer layer of the brain, responsible for memory, thinking, language, and decision-making.'
            },
            {
                id: 3,
                label: 'Optic Nerve',
                position: { x: 0.45, y: -1.38, z: 0.70 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.54, y: -0.18, z: 0.55 },
                imageUrl: 'Isolated_organs_images/optic_nerve.png',
                text: 'The optic nerve carries visual information from the eye to the brain, allowing us to see.'
            },
            {
                id: 4,
                label: 'Pons',
                position: { x: 2.01, y: -1.31, z: 1.82 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.08, y: -0.43, z: 0.08 },
                imageUrl: 'Isolated_organs_images/pons.png',
                text: 'The pons relays signals between different parts of the brain and plays a role in sleep, breathing, and facial movement.'
            },
            {
                id: 5,
                label: 'Pituitary Gland',
                position: { x: 0.46, y: -1.28, z: 0.76 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.225, y: -0.153, z: 0.284 },
                imageUrl: 'Isolated_organs_images/pituitary_gland.png',
                text: 'The pituitary gland is a small structure that releases hormones controlling growth, metabolism, and other glands throughout the body.'
            },
            {
                id: 6,
                label: 'Left Frontal Lobe',
                position: { x: 3.57, y: -0.58, z: 3.88 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 1.18, y: 0.27, z: 0.95 },
                imageUrl: 'Isolated_organs_images/left_frontal_lobe.png?v=2',
                text: 'The frontal lobe is involved in reasoning, planning, problem-solving, and personality.'
            },
            {
                id: 7,
                label: 'Right Frontal Lobe',
                position: { x: 2.18, y: -0.58, z: 4.77 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.42, y: 0.27, z: 0.97 },
                imageUrl: 'Isolated_organs_images/right_frontal_lobe.png?v=2',
                text: 'The frontal lobe is involved in reasoning, planning, problem-solving, and personality.'
            },
            {
                id: 8,
                label: 'Left Temporal Lobe',
                position: { x: 5.85, y: 0.77, z: -1.76 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 1.0, y: -0.19, z: -0.53 },
                imageUrl: 'Isolated_organs_images/left_temporal_lobe.png',
                text: 'The temporal lobe is involved in hearing, memory, and understanding language.'
            },
            {
                id: 9,
                label: 'Right Temporal Lobe',
                position: { x: -2.20, y: -0.79, z: 4.73 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: -0.57, y: -0.23, z: 0.98 },
                imageUrl: 'Isolated_organs_images/right_temporal_lobe.png',
                text: 'The temporal lobe is involved in hearing, memory, and understanding language.'
            },
            {
                id: 10,
                label: 'Left Parietal Lobe',
                position: { x: 5.85, y: 0.77, z: -1.76 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: 0.93, y: 0.55, z: -0.81 },
                imageUrl: 'Isolated_organs_images/left_parietal_lobe.png',
                text: 'The parietal lobe processes sensory information like touch, temperature, and pain, and helps with spatial awareness.'
            },
            {
                id: 11,
                label: 'Right Parietal Lobe',
                position: { x: -4.18, y: -0.57, z: 4.49 },
                target: { x: 0, y: 0, z: 0 },
                markerPosition: { x: -1.12, y: 0.43, z: 0.57 },
                imageUrl: 'Isolated_organs_images/right_parietal_lobe.png',
                text: 'The parietal lobe processes sensory information like touch, temperature, and pain, and helps with spatial awareness.'
            },
            {
                id: 12,
                label: 'Occipital Lobe',
                position: { x: -1.60, y: 0.31, z: -2.21 },
                target: { x: 0.24, y: -0.01, z: -0.23 },
                markerPosition: { x: -1.17, y: -0.15, z: -0.97 },
                imageUrl: 'Isolated_organs_images/occipital_lobe_rear.png',
                text: 'The occipital lobe is located at the back of the brain and is primarily responsible for processing visual information.'
            }
        ];
    }

    /**
     * Fly the camera to the annotation with the given id
     * @param {number} id
     * @param {number} duration - animation duration in ms
     */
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

    /**
     * Builds a floating panel with buttons for each region and a text box
     * for descriptions. Fully self-contained - injects its own styles and
     * DOM elements, does not touch existing HTML or UIController.
     */
    initUI() {
        // Inject styles once
        const style = document.createElement('style');
        style.textContent = `
            #annotation-panel {
                position: fixed;
                top: 20px;
                right: 20px;
                transform: none;
                background: rgba(20, 24, 38, 0.95);
                border-radius: 10px;
                padding: 0;
                width: 300px;
                max-height: 80vh;
                font-family: sans-serif;
                color: #eee;
                z-index: 1000;
                box-shadow: 0 4px 20px rgba(0,0,0,0.4);
                overflow-y: auto;
            }
            #annotation-image {
                width: 100%;
                max-height: 250px;
                object-fit: contain;
                display: block;
            }
            #annotation-text {
                font-size: 14px;
                line-height: 1.5;
                color: #ccc;
                min-height: 40px;
                max-height: 140px;
                overflow-y: auto;
                padding: 14px 16px;
            }
            #annotation-credit {
                font-size: 10px;
                color: #777;
                padding: 0 16px 10px 16px;
                display: none;
            }
            #annotation-learn-more {
                display: none;
                font-size: 12px;
                color: #7ab8ff;
                padding: 0 16px 14px 16px;
                text-decoration: none;
            }
            #annotation-learn-more:hover {
                text-decoration: underline;
            }
            #annotation-text .annotation-title {
                display: block;
                font-size: 16px;
                font-weight: bold;
                color: #fff;
                margin-bottom: 6px;
            }
            .brain-marker {
                transition: opacity 0.2s ease;
            }
            .brain-marker:hover {
                opacity: 1 !important;
            }
        `;
        document.head.appendChild(style);

        // Build panel - text box only, no button row (numbers live only on the markers)
        const panel = document.createElement('div');
        panel.id = 'annotation-panel';

        const image = document.createElement('img');
        image.id = 'annotation-image';
        image.style.display = 'none';

        const textBox = document.createElement('div');
        textBox.id = 'annotation-text';
        textBox.style.display = 'none';

        const credit = document.createElement('div');
        credit.id = 'annotation-credit';

        const learnMore = document.createElement('a');
        learnMore.id = 'annotation-learn-more';
        learnMore.textContent = 'Learn more →';
        learnMore.target = '_blank';
        learnMore.rel = 'noopener noreferrer';

        panel.appendChild(image);
        panel.appendChild(textBox);
        panel.appendChild(credit);
        panel.appendChild(learnMore);
        document.body.appendChild(panel);

        this.textBox = textBox;
        this.imageEl = image;
        this.creditEl = credit;
        this.learnMoreEl = learnMore;
    }

    /**
     * Places numbered markers on the brain surface, one per annotation.
     * Surface position is calculated automatically: it takes the direction
     * from the model center toward each annotation's camera position, and
     * places the marker along that same direction at the brain's surface
     * radius - so the number appears where the camera would be looking.
     * @param {number} surfaceRadius - approx radius of the brain model (default 3.1, matches this model's bounding sphere)
     */
    initMarkers(surfaceRadius = 3.1) {
        this.annotations.forEach((ann) => {
            let markerPos;

            if (ann.markerPosition) {
                // Use the precise, manually-picked point on the surface
                markerPos = new THREE.Vector3(ann.markerPosition.x, ann.markerPosition.y, ann.markerPosition.z);
            } else {
                // Fallback: estimate a surface point along the camera's viewing direction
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
                    this.textBox.innerHTML = `<span class="annotation-title">${ann.id}. ${ann.label}</span>${ann.text}`;
                    this.textBox.style.display = 'block';
                }
                if (this.imageEl) {
                    if (ann.imageUrl) {
                        this.imageEl.src = ann.imageUrl;
                        this.imageEl.alt = ann.label;
                        this.imageEl.style.display = 'block';
                    } else {
                        this.imageEl.style.display = 'none';
                    }
                }
                if (this.creditEl) {
                    if (ann.imageCredit) {
                        this.creditEl.textContent = ann.imageCredit;
                        this.creditEl.style.display = 'block';
                    } else {
                        this.creditEl.style.display = 'none';
                    }
                }
                if (this.learnMoreEl) {
                    if (ann.learnMoreUrl) {
                        this.learnMoreEl.href = ann.learnMoreUrl;
                        this.learnMoreEl.style.display = 'block';
                    } else {
                        this.learnMoreEl.style.display = 'none';
                    }
                }
                this.setActiveMarker(ann.id);
                this.goToAnnotation(ann.id);
            });

            const markerObject = new CSS2DObject(el);

            // Convert the world-space marker position into the model's local space,
            // so it stays correctly placed even after the model rotates via sliders.
            const localPos = markerPos.clone();
            this.brainModel.worldToLocal(localPos);
            markerObject.position.copy(localPos);

            this.brainModel.add(markerObject);
            this.markers.push(markerObject);
        });
    }

    /**
     * Fades markers translucent and disables their clicks during auto-rotate,
     * since they'd otherwise spin around distractingly and be hard to read/click.
     * Restores full visibility when auto-rotate stops.
     * @param {boolean} faded
     */
    setMarkersFaded(faded) {
        this.markers.forEach((markerObject) => {
            markerObject.element.style.opacity = faded ? '0.15' : '1';
            markerObject.element.style.pointerEvents = faded ? 'none' : 'auto';
            markerObject.element.style.transition = 'opacity 0.4s ease';
        });
        this.forceHidden = faded;
    }

    setActiveMarker(id) {
        this.activeAnnotationId = id;
        this.markers.forEach((markerObject, i) => {
            const ann = this.annotations[i];
            const el = markerObject.element;
            if (ann.id === id) {
                el.style.background = 'rgba(74, 158, 255, 1)';
                el.style.opacity = '1';
                el.style.transform = 'scale(1.4)';
                el.style.zIndex = '10';
                el.style.boxShadow = '0 0 14px rgba(74, 158, 255, 0.9)';
            } else {
                el.style.background = 'rgba(30, 30, 35, 0.55)';
                el.style.opacity = '0.5';
                el.style.transform = 'scale(1)';
                el.style.zIndex = '1';
                el.style.boxShadow = '0 0 6px rgba(0, 0, 0, 0.5)';
            }
        });
    }

    /**
     * Call every frame (from main.js's animate loop) to fade markers that are
     * on the far side of the brain, facing away from the camera - so they
     * don't show through the mesh when they should be visually hidden behind it.
     * Markers facing the camera stay at a base translucent opacity, and
     * become fully visible on hover via the .brain-marker:hover CSS rule.
     * @param {THREE.Camera} camera
     */
    updateMarkerVisibility(camera) {
        if (this.forceHidden || this.tourActive || this.activeAnnotationId !== null) return;

        const modelWorldPos = new THREE.Vector3();
        this.brainModel.getWorldPosition(modelWorldPos);

        this.markers.forEach((markerObject) => {
            const markerWorldPos = new THREE.Vector3();
            markerObject.getWorldPosition(markerWorldPos);

            // Direction from the model's center outward to this marker
            const outward = markerWorldPos.clone().sub(modelWorldPos).normalize();
            // Direction from the marker toward the camera
            const toCamera = camera.position.clone().sub(markerWorldPos).normalize();

            const facingCamera = outward.dot(toCamera) > 0.05;

            markerObject.element.style.opacity = facingCamera ? '0.55' : '0.05';
            markerObject.element.style.pointerEvents = facingCamera ? 'auto' : 'none';
        });
    }

    /**
     * Starts a guided tour: flies to each annotation in order, shows its
     * name/description, pauses, then moves to the next - looping forever
     * until stopTour() is called.
     * @param {number} pauseDuration - ms to pause at each stop after arriving
     */
    startTour(pauseDuration = 3000) {
        if (this.tourActive) return;
        this.tourActive = true;
        this.tourIndex = 0;
        this._runTourStep(pauseDuration);
    }

    stopTour() {
        this.tourActive = false;
        if (this.tourTimeout) {
            clearTimeout(this.tourTimeout);
            this.tourTimeout = null;
        }
    }

    _runTourStep(pauseDuration) {
        if (!this.tourActive || this.annotations.length === 0) return;

        const ann = this.annotations[this.tourIndex];
        const flightDuration = 1500;

        this.goToAnnotation(ann.id, flightDuration);

        if (this.textBox) {
            this.textBox.innerHTML = `<span class="annotation-title">${ann.id}. ${ann.label}</span>${ann.text}`;
            this.textBox.style.display = 'block';
        }
        this.setActiveMarker(ann.id);
        if (this.imageEl) {
            if (ann.imageUrl) {
                this.imageEl.src = ann.imageUrl;
                this.imageEl.alt = ann.label;
                this.imageEl.style.display = 'block';
            } else {
                this.imageEl.style.display = 'none';
            }
        }
        if (this.creditEl) {
            if (ann.imageCredit) {
                this.creditEl.textContent = ann.imageCredit;
                this.creditEl.style.display = 'block';
            } else {
                this.creditEl.style.display = 'none';
            }
        }
        if (this.learnMoreEl) {
            if (ann.learnMoreUrl) {
                this.learnMoreEl.href = ann.learnMoreUrl;
                this.learnMoreEl.style.display = 'block';
            } else {
                this.learnMoreEl.style.display = 'none';
            }
        }

        this.tourIndex = (this.tourIndex + 1) % this.annotations.length;

        this.tourTimeout = setTimeout(() => {
            this._runTourStep(pauseDuration);
        }, flightDuration + pauseDuration);
    }
}