import { useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { useIsMobile } from '../../hooks';
import { useNavigate } from 'react-router-dom';
import { projectPath } from '../../utils/projectSlug';

interface InteractiveProjectProps {
  children: ReactNode;
  position: [number, number, number];
  index: number;
}

export function InteractiveProject({ children, position, index }: InteractiveProjectProps) {
  const projects = useStore(state => state.projects);
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  
  const dragState = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    hasDragged: false
  });
  // Góc kéo giữ trong ref: kéo xoay không render lại React ở mỗi lần di chuột.
  const dragRot = useRef({ x: 0, y: 0 });

  const scroll = useScroll();
  const lastScroll = useRef(scroll ? scroll.offset : 0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const ease = 1 - Math.exp(-6.3 * dt); // ≈ lerp 0.1 ở 60 fps
    const grab = 1 - Math.exp(-96 * dt);  // ≈ lerp 0.8 ở 60 fps
    if (scroll && Math.abs(scroll.offset - lastScroll.current) > 0.0001) {
       if (hovered) {
          setHovered(false);
          document.body.style.cursor = 'auto';
       }
    }
    if (scroll) {
       lastScroll.current = scroll.offset;
    }

    if (!group.current) return;
    const before = group.current.scale.x + group.current.position.y + group.current.rotation.x + group.current.rotation.y;
    // Tăng kích thước hiển thị lên 1.5 lần
    const targetScale = hovered && !reducedMotion ? 1.95 : 1.8;
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, targetScale, ease));
    
    // Nổi lên nhẹ khi hover, và nổi cao hơn khi đang kéo xoay để không bị lẹm vào kệ
    const targetY = dragState.current.isDragging ? 0.8 : (hovered && !reducedMotion ? 0.2 : 0);
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetY, ease);

    if (dragState.current.isDragging) {
      // Khi đang drag, quay sát với tay (tăng lerp từ 0.2 lên 0.8 để xóa độ trễ)
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, dragRot.current.y, grab);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, dragRot.current.x, grab);
    } else if (hovered && !reducedMotion) {
      // Khi hover (không drag), tự động lắc lư nhẹ
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, Math.sin(state.clock.elapsedTime * 1.5) * 0.05, ease);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0, ease);
    } else {
      // Khi bình thường, trả về 0
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, 0, ease);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0, ease);
    }
    // Mô hình còn đang chuyển động: bóng đổ của nó phải được vẽ lại (xem Scene.tsx).
    const after = group.current.scale.x + group.current.position.y + group.current.rotation.x + group.current.rotation.y;
    if (Math.abs(after - before) > 1e-5) state.gl.shadowMap.needsUpdate = true;
  });

  return (
    <group position={position}>
      <group
        ref={group}
        onClick={(e) => {
           e.stopPropagation();
           if (dragState.current.hasDragged) {
              dragState.current.hasDragged = false;
              return;
           }
           const project = projects[index];
           if (project) navigate(projectPath(project), { state: { returnTo: '/' } });
        }}
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
           // Trên mobile, không chặn sự kiện để người dùng lướt web bình thường
           if (isMobile) return;
           
           e.stopPropagation();
           if (e.target && 'setPointerCapture' in e.target && typeof (e.target as Element).setPointerCapture === 'function') {
             (e.target as Element).setPointerCapture(e.pointerId);
           }
           dragState.current.isDragging = true;
           dragState.current.startX = e.clientX;
           dragState.current.startY = e.clientY;
           dragState.current.hasDragged = false;
           document.body.style.cursor = 'grabbing';
        }}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
           if (isMobile) return;
           if (dragState.current.isDragging) {
              e.stopPropagation();
              const deltaX = e.clientX - dragState.current.startX;
              const deltaY = e.clientY - dragState.current.startY;
              
              if (!dragState.current.hasDragged) {
                 const isTouch = e.pointerType === 'touch';
                 if (isTouch) {
                    if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
                       dragState.current.hasDragged = true;
                    }
                 } else {
                    if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
                       dragState.current.hasDragged = true;
                    }
                 }
              }

              if (dragState.current.hasDragged) {
                 // Ngang: mở rộng giới hạn lên 60 độ (Math.PI / 3), tốc độ xoay x2 để khớp với ngón tay
                 let newRotY = deltaX * 0.01;
                 newRotY = THREE.MathUtils.clamp(newRotY, -Math.PI / 3, Math.PI / 3);
                 dragRot.current.y = newRotY;

                 // Dọc: mở rộng góc ngửa
                 let newRotX = deltaY * 0.01;
                 newRotX = THREE.MathUtils.clamp(newRotX, -Math.PI / 6, Math.PI / 4);
                 dragRot.current.x = newRotX;
              }
           }
        }}
        onPointerUp={(e: ThreeEvent<PointerEvent>) => {
           if (isMobile) return;
           e.stopPropagation();
           if (e.target && 'releasePointerCapture' in e.target && typeof (e.target as Element).releasePointerCapture === 'function') {
             (e.target as Element).releasePointerCapture(e.pointerId);
           }
           dragState.current.isDragging = false;
           dragRot.current = { x: 0, y: 0 };
           document.body.style.cursor = hovered ? 'pointer' : 'auto';
        }}
        onPointerCancel={() => {
           if (isMobile) return;
           dragState.current.isDragging = false;
           dragRot.current = { x: 0, y: 0 };
           document.body.style.cursor = hovered ? 'pointer' : 'auto';
        }}
        onPointerOver={(e) => { 
           if (isMobile) return;
           e.stopPropagation(); 
           setHovered(true); 
           if (!dragState.current.isDragging) {
             document.body.style.cursor = 'pointer'; 
           }
        }}
        onPointerOut={(e) => { 
           if (isMobile) return;
           e.stopPropagation(); 
           setHovered(false); 
           if (!dragState.current.isDragging) {
             document.body.style.cursor = 'auto'; 
           }
        }}
      >
        {children}
      </group>
    </group>
  );
}
