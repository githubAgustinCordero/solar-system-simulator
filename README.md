# 🌍 Simulador del Sistema Solar

Una aplicación visual interactiva para simular el sistema solar en tiempo real, con trayectorias de planetas, asteroides y control total sobre la simulación.

## Características

✨ **Visualización en Tiempo Real**
- Simulación realista del movimiento orbital de los 8 planetas
- Sol en el centro como punto de referencia
- Trayectorias visuales para cada cuerpo celeste

🌠 **Asteroides Configurables**
- Cantidad de asteroides ajustable de 0 a 500 mediante slider
- Movimiento orbital realista bajo influencia gravitatoria
- Trayectorias visibles para cada asteroide

🎮 **Controles Completos**
- **Pausar/Reanudar**: Pausa y reanuda la simulación
- **Velocidad de Simulación**: Ajusta la velocidad de 0.1x a 5x
- **Zoom**: Acerca y aleja la vista de 0.5x a 3x
- **Etiquetas**: Muestra/oculta los nombres de los cuerpos
- **Órbitas**: Muestra/oculta las líneas de órbita
- **Reiniciar**: Reinicia la simulación a su estado inicial
- **Arrastrar**: Haz clic y arrastra para pan por la simulación

📊 **Información en Vivo**
- Contador de días simulados
- Cantidad total de objetos visibles
- Leyenda de colores para identificar cuerpos celestes

## Cuerpos Celestes

| Nombre | Color | Distancia Orbital |
|--------|-------|-------------------|
| Sol | Amarillo dorado | Centro |
| Mercurio | Marrón oscuro | 50 unidades |
| Venus | Naranja claro | 90 unidades |
| Tierra | Azul | 140 unidades |
| Marte | Rojo ladrillo | 190 unidades |
| Júpiter | Dorado/Marrón | 300 unidades |
| Saturno | Beige | 400 unidades |
| Urano | Cian | 500 unidades |
| Neptuno | Azul profundo | 600 unidades |
| Asteroides | Gris | Cinturón (200-500) |

## Uso

1. Abre `index.html` en tu navegador
2. Usa los sliders para ajustar:
   - Cantidad de asteroides
   - Velocidad de simulación
   - Nivel de zoom
3. Usa los botones para:
   - Pausar/reanudar
   - Mostrar/ocultar etiquetas y órbitas
   - Reiniciar la simulación
4. Arrastra con el ratón para desplazarte por el sistema solar

## Características Técnicas

- **Renderizado Canvas 2D**: Rendimiento optimizado
- **Física Orbital Realista**: Movimiento kepleriano simplificado
- **Trayectorias Dinámicas**: Rastros visuales para cada cuerpo
- **Responsive Design**: Interfaz adaptable a diferentes tamaños de pantalla
- **Controles Interactivos**: Sliders, botones y arrastre con ratón

## Optimizaciones

- Limitación de rendimiento adaptativa
- Limitación de trazos históricos para no saturar memoria
- Desvanecimiento progresivo de trayectorias
- Efectos de brillo para visualización mejorada

## Requisitos

- Navegador web moderno con soporte Canvas
- JavaScript habilitado
- Mínimo 1024x768 de resolución recomendada

## API de Simulación

### Clase `CelestialBody`
Representa un cuerpo celeste como planeta o satélite.

```javascript
const planet = new CelestialBody(
    name,           // Nombre del planeta
    x,              // Posición X inicial
    y,              // Posición Y inicial
    radius,         // Radio visual
    color,          // Color del cuerpo
    speed,          // Velocidad orbital
    trailLength     // Longitud del rastro
);
```

### Clase `Asteroid`
Representa un asteroide con física gravitatoria.

```javascript
const asteroid = new Asteroid(
    x,              // Posición X
    y,              // Posición Y
    radius,         // Radio del asteroide
    color           // Color
);
```

### Clase `SolarSystemSimulator`
Controlador principal de la simulación.

```javascript
const sim = new SolarSystemSimulator('canvasId');
```

## Futuras Mejoras

- [ ] Simulación de lunas
- [ ] Cometas con colas dinámicas
- [ ] Sistema de colisiones
- [ ] Datos astronómicos reales
- [ ] Exportar trayectorias
- [ ] Modo de vista 3D
- [ ] Velocidades orbitales realistas
- [ ] Eventos astronómicos especiales

## Licencia

Este proyecto es de código abierto y está disponible para uso educativo y personal.
