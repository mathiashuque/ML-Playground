# ML Playground — Ideas y visión del proyecto

## 1. Resumen

**ML Playground** será un showcase interactivo de algoritmos, técnicas y conceptos de Machine Learning. El objetivo no es crear otra colección de notebooks aislados, sino una aplicación web en la que cualquier persona pueda:

- entender intuitivamente cómo funciona un concepto;
- modificar parámetros y observar el resultado en tiempo real;
- comparar algoritmos sobre un mismo problema;
- consultar métricas, ventajas, limitaciones y casos de uso;
- explorar cómo se lleva un modelo desde un experimento hasta una aplicación.

El proyecto estará orientado a un portfolio de Software Engineer. Por eso deberá demostrar no solo conocimiento de ML, sino también diseño de producto, arquitectura, calidad de código, testing, observabilidad, accesibilidad y capacidad para explicar sistemas complejos de forma clara.

## 2. Propuesta de valor

La idea central puede resumirse así:

> Un laboratorio visual e interactivo para aprender qué hacen los algoritmos de Machine Learning, cuándo utilizarlos y qué decisiones de ingeniería existen alrededor de ellos.

Cada módulo debería responder cuatro preguntas:

1. **¿Qué problema resuelve?**
2. **¿Cómo funciona intuitivamente?**
3. **¿Cómo cambia su comportamiento al modificar los datos o hiperparámetros?**
4. **¿Qué trade-offs tendría al utilizarlo en un sistema real?**

## 3. Público objetivo

- Recruiters y Engineering Managers que visiten el portfolio.
- Software Engineers con curiosidad por ML.
- Estudiantes que busquen explicaciones visuales.
- Personas técnicas que quieran comparar modelos sin preparar un entorno local.

La aplicación debería ser fácil de explorar sin conocimientos previos, pero incluir suficiente profundidad técnica como para resultar interesante a un perfil experimentado.

## 4. Principios del producto

### Interactivo antes que enciclopédico

Una pequeña demo que permita mover un parámetro comunica más que varias páginas de teoría.

### Intuición y profundidad

Cada tema tendrá una explicación simple y una sección técnica opcional con fórmulas, pseudocódigo y complejidad computacional.

### Comparaciones justas

Cuando se comparen modelos, deberán utilizar el mismo dataset, partición y métricas. Esto evita conclusiones engañosas.

### Resultados reproducibles

Las demos que dependan de aleatoriedad deberían permitir definir una semilla y compartir la configuración mediante la URL.

### Limitaciones explícitas

Cada módulo deberá explicar cuándo un algoritmo falla, qué supuestos realiza y qué riesgos existen al utilizarlo.

### Ingeniería visible

El proyecto debe dejar ver las decisiones detrás del producto: arquitectura, contratos de API, validación, tests, rendimiento, accesibilidad y documentación.

## 5. Estructura sugerida de una demo

Todas las demos pueden compartir un formato consistente:

1. **Introducción breve:** definición y caso de uso.
2. **Playground:** datos, controles y visualización interactiva.
3. **Cómo funciona:** explicación paso a paso.
4. **Métricas:** interpretación del resultado.
5. **Comparación:** comportamiento frente a otros algoritmos.
6. **Trade-offs:** ventajas, limitaciones y coste computacional.
7. **En producción:** consideraciones de datos, serving y monitoreo.
8. **Referencias:** documentación, papers o recursos utilizados.

## 6. Módulos y conceptos

### 6.1 Fundamentos

Estos temas pueden funcionar como una introducción común al resto del sitio:

- aprendizaje supervisado, no supervisado y por refuerzo;
- features, labels, muestras y datasets;
- entrenamiento, validación y test;
- inferencia;
- parámetros e hiperparámetros;
- función de pérdida;
- generalización;
- underfitting y overfitting;
- regularización;
- bias-variance trade-off;
- normalización y estandarización;
- feature engineering;
- data leakage;
- class imbalance;
- validación cruzada;
- búsqueda de hiperparámetros;
- interpretabilidad;
- concept drift y data drift.

**Idea de demo:** dibujar manualmente puntos de entrenamiento y test para observar cómo cambia la capacidad de generalización de un modelo.

### 6.2 Regresión

#### Regresión lineal

- línea de mejor ajuste;
- error cuadrático medio;
- descenso de gradiente;
- efecto de outliers;
- regularización L1 y L2.

**Demo:** añadir puntos a un gráfico, ajustar pendiente e intercepto manualmente y luego comparar contra la solución calculada por el modelo.

#### Regresión polinómica

- transformación de features;
- complejidad del modelo;
- overfitting al aumentar el grado.

**Demo:** seleccionar el grado del polinomio y observar simultáneamente el error de entrenamiento y validación.

### 6.3 Clasificación

#### Regresión logística

- probabilidad y función sigmoide;
- umbral de decisión;
- frontera de decisión;
- precisión, recall, F1 y ROC-AUC.

**Demo:** modificar el umbral y observar cómo cambia la matriz de confusión.

#### K-Nearest Neighbors

- distancia entre observaciones;
- efecto de `k`;
- importancia del escalado;
- coste de inferencia.

**Demo:** agregar un punto nuevo y visualizar sus vecinos más cercanos y la votación.

#### Árboles de decisión

- divisiones y pureza;
- Gini y entropía;
- profundidad;
- poda y overfitting.

**Demo:** mostrar al mismo tiempo la frontera de decisión y el árbol generado.

#### Random Forest y Gradient Boosting

- ensembles;
- bagging frente a boosting;
- diversidad de modelos;
- importancia de features.

**Demo:** comparar un árbol individual con un bosque y visualizar cómo disminuye la varianza.

#### Support Vector Machines

- margen máximo;
- support vectors;
- kernels;
- parámetro de regularización.

**Demo:** mover puntos y observar qué muestras terminan definiendo el margen.

#### Naive Bayes

- probabilidad condicional;
- teorema de Bayes;
- supuesto de independencia;
- clasificación de texto.

**Demo:** clasificador de spam que muestre qué palabras contribuyen a cada predicción.

### 6.4 Clustering y aprendizaje no supervisado

#### K-Means

- centroides;
- inicialización;
- inercia;
- elección de `k`;
- sensibilidad a escala y outliers.

**Demo:** ejecutar cada iteración de forma manual para observar cómo se mueven los centroides.

#### DBSCAN

- densidad;
- puntos core, border y noise;
- clusters con formas no esféricas;
- efecto de `eps` y `minSamples`.

**Demo:** comparar K-Means y DBSCAN sobre datasets con lunas, círculos y ruido.

#### Clustering jerárquico

- distancia entre clusters;
- estrategias de linkage;
- dendrogramas.

**Demo:** cortar el dendrograma a distintas alturas y actualizar los grupos del gráfico.

### 6.5 Reducción de dimensionalidad

#### PCA

- varianza explicada;
- componentes principales;
- proyección;
- pérdida de información.

**Demo:** rotar los ejes principales de un dataset 2D y visualizar la reconstrucción.

#### t-SNE y UMAP

- visualización de datos de alta dimensión;
- preservación de estructura local;
- riesgos de interpretar distancias globales.

**Demo:** proyectar embeddings de palabras o imágenes y permitir colorearlos por categoría.

### 6.6 Redes neuronales y Deep Learning

- perceptrón;
- capas, pesos, biases y activaciones;
- forward pass;
- backpropagation;
- descenso de gradiente;
- learning rate;
- batch, epoch y optimizadores;
- dropout;
- CNN para imágenes;
- RNN y LSTM para secuencias;
- transformers y attention.

**Ideas de demos:**

- construir una red pequeña conectando neuronas visualmente;
- visualizar activaciones durante una predicción;
- mostrar paso a paso cómo se actualizan los pesos;
- dibujar un dígito y clasificarlo;
- visualizar un mapa de atención entre tokens.

### 6.7 Natural Language Processing

#### Procesamiento clásico

- tokenización;
- normalización;
- stemming y lemmatization;
- stop words;
- n-grams;
- Bag of Words;
- TF-IDF;
- similitud del coseno.

**Demo:** escribir dos textos y observar su representación y similitud.

#### Embeddings

- representaciones densas;
- distancia semántica;
- búsqueda vectorial;
- word embeddings frente a sentence embeddings.

**Demo:** buscador semántico sobre una pequeña colección de documentos con visualización de similitudes.

#### Tareas de NLP

- clasificación de texto;
- análisis de sentimiento;
- reconocimiento de entidades;
- resumen;
- traducción;
- question answering.

**Demo:** análisis de sentimiento que muestre score, nivel de confianza y posibles errores por sarcasmo o contexto.

#### Transformers y LLMs

- tokens y contexto;
- self-attention;
- embeddings posicionales;
- pretraining y fine-tuning;
- prompting;
- RAG;
- alucinaciones;
- evaluación;
- seguridad y privacidad.

**Demo de RAG:** permitir hacer preguntas sobre un conjunto pequeño de documentos y mostrar las fuentes recuperadas, la similitud y la respuesta generada.

### 6.8 Sistemas de recomendación

- popularidad como baseline;
- filtrado colaborativo;
- filtrado basado en contenido;
- factorización de matrices;
- cold start;
- diversidad y serendipia;
- métricas offline frente a impacto de producto.

**Demo:** recomendar películas o libros y explicar qué elementos influyeron en cada sugerencia.

### 6.9 Anomalías y series temporales

#### Detección de anomalías

- reglas estadísticas;
- Isolation Forest;
- Local Outlier Factor;
- falsos positivos;
- selección de umbrales.

**Demo:** modificar el umbral y observar el impacto en alertas detectadas.

#### Series temporales

- tendencia y estacionalidad;
- ventanas temporales;
- autocorrelación;
- backtesting;
- forecasting;
- riesgo de leakage temporal.

**Demo:** seleccionar una ventana de entrenamiento y comparar un baseline estacional con un modelo más complejo.

### 6.10 Reinforcement Learning

- agente, entorno, estado, acción y recompensa;
- policy;
- exploración frente a explotación;
- Q-Learning.

**Demo:** un agente que aprende a resolver un grid world, con una tabla Q visible y control de velocidad.

### 6.11 ML responsable

- sesgo en los datos;
- fairness;
- explicabilidad;
- privacidad;
- seguridad;
- impacto de falsos positivos y negativos;
- model cards;
- documentación de datasets;
- uso responsable de modelos generativos.

**Demo:** comparar métricas globales y por subgrupo para mostrar por qué una buena precisión total puede ocultar un comportamiento injusto.

## 7. Datasets interactivos

Conviene empezar con datasets pequeños, rápidos y fáciles de interpretar:

- puntos generados por el usuario;
- blobs, círculos y lunas;
- Iris;
- Wine;
- Digits o MNIST reducido;
- Titanic, únicamente si se contextualizan sus limitaciones;
- spam de mensajes;
- reseñas con sentimiento;
- catálogo pequeño de películas, libros o productos;
- series temporales sintéticas.

Cada dataset debería incluir una ficha con origen, licencia, tamaño, features, posibles sesgos y transformaciones aplicadas.

## 8. Experiencia de usuario

### Navegación

- portada con una presentación corta del proyecto;
- catálogo filtrable por tipo de problema, dificultad y modalidad;
- ruta de aprendizaje sugerida;
- página independiente para cada demo;
- buscador de conceptos;
- glosario;
- enlaces entre conceptos relacionados.

### Controles comunes

- selector de dataset;
- controles de hiperparámetros;
- semilla aleatoria;
- botones para entrenar, pausar, avanzar una iteración y reiniciar;
- vista de datos crudos;
- comparación lado a lado;
- exportación de configuración;
- enlace compartible al estado actual.

### Visualizaciones

- fronteras de decisión;
- curvas de aprendizaje;
- matrices de confusión;
- curvas ROC y Precision-Recall;
- árboles;
- dendrogramas;
- evolución de funciones de pérdida;
- mapas de calor;
- espacios de embeddings;
- importancia de features.

Las visualizaciones deberán utilizar color, texto, formas y patrones de manera redundante para no depender únicamente de la percepción del color.

## 9. Arquitectura posible

### Frontend

- Next.js y TypeScript;
- componentes reutilizables para sliders, gráficos, métricas y paneles explicativos;
- visualizaciones con SVG, Canvas o una librería especializada;
- ejecución en el navegador para algoritmos pequeños;
- estado reproducible mediante parámetros de URL;
- diseño responsive y accesible.

### Backend

Para el MVP, varias demos pueden ejecutarse completamente en el navegador. Un backend será útil cuando existan:

- modelos más pesados;
- inferencia con Python;
- procesamiento de documentos;
- almacenamiento de experimentos;
- colas de trabajo;
- límites de uso;
- telemetría.

Una evolución razonable sería mantener Next.js como aplicación principal y añadir un servicio Python separado con FastAPI para los modelos que dependan del ecosistema de Python.

### Contrato entre frontend y modelos

Las respuestas de inferencia deberían ser explícitas y versionadas. Por ejemplo:

```json
{
  "model": "logistic-regression",
  "version": "1",
  "prediction": 1,
  "probabilities": [0.18, 0.82],
  "metrics": {
    "latencyMs": 12
  },
  "explanation": {
    "featureContributions": []
  }
}
```

### Estrategia híbrida

- **Cliente:** algoritmos educativos y datasets pequeños.
- **API de Next.js:** validación, persistencia ligera y composición de respuestas.
- **Servicio Python:** entrenamiento o inferencia de modelos reales.
- **Workers:** tareas lentas o procesamiento de documentos, si el alcance crece.

## 10. Aspectos de Software Engineering que conviene mostrar

### Calidad

- TypeScript estricto;
- schemas compartidos para validar entradas y salidas;
- manejo consistente de errores;
- linting y formato automatizado;
- convenciones claras de componentes y módulos.

### Testing

- tests unitarios de algoritmos y transformaciones;
- tests de componentes;
- tests de integración para las APIs;
- tests end-to-end para los flujos principales;
- fixtures deterministas;
- tests de accesibilidad;
- validación de propiedades, por ejemplo que las probabilidades sumen uno.

### Rendimiento

- carga diferida de demos pesadas;
- Web Workers para evitar bloquear la interfaz;
- límites de tamaño para datasets;
- caching de resultados deterministas;
- presupuestos de rendimiento;
- medición de Core Web Vitals y latencia de inferencia.

### Observabilidad

- logs estructurados;
- métricas de latencia y errores;
- identificadores de request;
- trazas para flujos con varios servicios;
- panel de salud;
- información de versión del modelo;
- monitoreo de drift en una demo de producción simulada.

### Seguridad y privacidad

- validación y límites de payload;
- rate limiting para inferencias costosas;
- sanitización de archivos y texto;
- protección de secretos;
- política de retención de datos;
- no almacenar entradas sensibles sin consentimiento;
- modelado de amenazas para demos con archivos o LLMs.

### DevOps

- CI con lint, typecheck, tests y build;
- despliegues de preview;
- contenedores para servicios auxiliares;
- variables de entorno documentadas;
- health checks;
- rollback y versionado de modelos.

## 11. Elementos que elevan el valor para el portfolio

### Página “Engineering”

Una sección que explique:

- decisiones arquitectónicas;
- por qué algunos modelos corren en el cliente y otros en el servidor;
- cómo se versionan modelos y contratos;
- cómo se evitan bloqueos de UI;
- cómo se prueban resultados no deterministas;
- qué simplificaciones se hicieron para el MVP.

### Architecture Decision Records

Registrar decisiones relevantes en documentos breves:

- elección de visualización;
- ejecución en cliente frente a servidor;
- incorporación de Python;
- estrategia de estado compartible;
- selección y licencias de datasets.

### Model Cards

Cada modelo puede incluir:

- propósito;
- datos utilizados;
- métricas;
- limitaciones;
- usos apropiados e inapropiados;
- consideraciones éticas.

### Historias técnicas

Publicar pequeños artículos asociados al proyecto:

- “Cómo ejecuté K-Means sin bloquear la interfaz”.
- “Por qué accuracy no es suficiente”.
- “Cómo diseñé URLs reproducibles para experimentos de ML”.
- “De notebook a aplicación: contratos, validación y observabilidad”.

### Casos de fallo

Mostrar fallos deliberadamente aporta más valor que enseñar únicamente el resultado ideal:

- K-Means con clusters no esféricos;
- regresión lineal con outliers;
- árbol profundo que memoriza datos;
- alta accuracy en un dataset desbalanceado;
- similitud semántica con resultados ambiguos;
- drift que degrada un modelo.

## 12. MVP recomendado

El MVP debería ser pequeño, coherente y terminado. Una primera versión convincente puede incluir:

1. **Regresión lineal:** puntos editables, línea de ajuste y función de pérdida.
2. **K-Nearest Neighbors:** clasificación visual y efecto de `k`.
3. **Árbol de decisión:** frontera de decisión y estructura del árbol.
4. **K-Means:** animación de las iteraciones.
5. **NLP con TF-IDF:** similitud o clasificación de textos.
6. **Fundamentos:** métricas, overfitting y partición de datos.
7. **Página Engineering:** arquitectura, testing y decisiones técnicas.

Esto cubre regresión, clasificación, aprendizaje no supervisado, NLP y fundamentos sin depender inicialmente de infraestructura pesada.

## 13. Roadmap sugerido

### Fase 1 — Base del producto

- definir identidad visual y navegación;
- crear el catálogo de demos;
- diseñar el layout reutilizable de una demo;
- implementar componentes de controles y métricas;
- añadir URLs reproducibles;
- establecer CI, tests y accesibilidad.

### Fase 2 — MVP de algoritmos

- regresión lineal;
- KNN;
- árbol de decisión;
- K-Means;
- TF-IDF;
- páginas de conceptos fundamentales.

### Fase 3 — Comparación y profundidad

- comparación lado a lado;
- matrices de confusión y curvas;
- generación de datasets sintéticos;
- casos de fallo;
- model cards;
- documentación de arquitectura.

### Fase 4 — Modelos avanzados

- embeddings;
- búsqueda semántica;
- pequeña demo de red neuronal;
- visualización de attention;
- sistema de recomendación;
- detección de anomalías.

### Fase 5 — ML en producción

- servicio de inferencia en Python;
- versionado de modelos;
- colas para trabajos pesados;
- monitoreo de latencia y drift;
- demo de RAG con citas;
- panel técnico de observabilidad.

## 14. Ideas de identidad y naming

Posibles nombres:

- ML Playground
- Model Lab
- Gradient Garden
- Learn by Prediction
- ML Atlas
- ModelScope
- The Learning Machine

Posible subtítulo:

> Explore, visualize and understand Machine Learning — from first principles to production.

La identidad visual puede inspirarse en un laboratorio: cuadrículas, nodos, puntos, curvas y paneles de experimentación, procurando que la interfaz siga siendo limpia y legible.

## 15. Criterios para decidir qué construir

Antes de agregar una demo, conviene evaluar:

- ¿enseña algo que se puede observar visualmente?
- ¿permite experimentar, no solo leer?
- ¿explica limitaciones y no únicamente el caso ideal?
- ¿aporta variedad respecto de los módulos existentes?
- ¿puede funcionar rápido con un dataset pequeño?
- ¿demuestra una habilidad de ingeniería nueva?
- ¿es posible probarla de manera determinista?

Si una demo no cumple varias de estas condiciones, puede ser mejor documentar el concepto brevemente y dedicar el esfuerzo a una experiencia más significativa.

## 16. Definición de éxito

La primera versión se considerará exitosa si una persona puede entrar al sitio y, en pocos minutos:

- comprender la propuesta del proyecto;
- ejecutar al menos una demo sin instrucciones externas;
- explicar cómo un hiperparámetro cambió el resultado;
- identificar una limitación del algoritmo;
- ver evidencia clara de buenas prácticas de ingeniería;
- acceder al código, la arquitectura y las decisiones técnicas.

El objetivo final no es demostrar que se conocen muchos nombres de algoritmos, sino que se sabe convertir conceptos de ML en software comprensible, confiable y útil.
