# Registro de cambios

Todos los cambios relevantes de la plataforma se documentan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
[versionamiento semántico](https://semver.org/lang/es/).

## [1.12.0] - 2026-11-30

### Agregado

- Enlace "¿Cómo se calcula?" en la nota de la proyección de egreso. Abre una ventana que explica el
  cálculo paso a paso con los datos del estudiante: el período en que parte el plan, un ramo de su
  plan que espera por el semestre en que se dicta, la carga semestral, las fechas de egreso, las
  referencias por créditos y por previaturas (con su cadena de ramos más larga) y lo que la
  estimación no considera.
- Sección "¿Cómo se estima tu egreso?" en la Guía.
- Explicación del cálculo en la página del plan posible del PDF.

## [1.11.0] - 2026-11-30

### Agregado

- Plan posible de los semestres que faltan, en la proyección de egreso de Mis estadísticas (botón
  "Ver un plan posible") y en el PDF. Ubica cada ramo pendiente en el primer semestre en que se
  dicta y en que sus requisitos ya estarían aprobados, con la carga semestral de la malla, y da
  prioridad a los ramos de semestres anteriores. Cada ramo del plan abre su detalle.

### Corregido

- La proyección de egreso subestimaba los semestres que faltan cuando había líneas de ramos
  atrasadas, porque calculaba por separado los créditos y la cadena de previaturas e ignoraba el
  semestre del año en que se dicta cada ramo. Ahora los semestres que faltan y el egreso estimado
  salen del plan posible; los créditos y la cadena de previaturas quedan como referencia.
- Los ramos que requieren autorización del consejo se ubican en el plan cuando ya están aprobados
  todos los semestres anteriores al del ramo.

## [1.10.0] - 2026-11-27

Segunda parte de la fase 6: perfil y ritmo del estudiante.

### Agregado

- Año de ingreso opcional. En la pantalla de inicio se puede entrar con el año de ingreso, que
  elige la malla correspondiente (2024 a 2026 para la DU 416, 2027 en adelante para la Malla 2027).
- Etiqueta "Año de ingreso" bajo el nombre de la malla, con un panel para agregarlo, cambiarlo o
  quitarlo.
- Egreso según la duración de la malla y egreso estimado según el avance en la proyección de
  egreso de Mis estadísticas. Cuando el estimado es posterior se muestra un mensaje de tono neutro
  que invita a revisar el plan con la Dirección Docente.
- Año de ingreso y egreso en el informe PDF: en el encabezado y en la proyección de egreso.
- Explicación del año de ingreso en la Guía.

## [1.9.0] - 2026-11-27

Pensada para la difusión entre estudiantes nuevos mediante un código QR.

### Agregado

- Enlace directo a cada malla: `?malla=2027` abre la Malla 2027 y `?malla=du416` la Malla DU 416,
  sin pasar por la pantalla de elección. La malla queda guardada y el parámetro se limpia de la
  barra de direcciones.
- Mensaje de bienvenida para estudiantes nuevos, con un acceso a la Guía. Aparece mientras no hay
  ramos marcados y no vuelve a mostrarse una vez cerrado.
- Interfaz simplificada mientras no hay ramos aprobados: la barra superior muestra los semestres,
  ramos y créditos de la malla, y las estadísticas, el enlace para compartir, el PDF y el reinicio
  se habilitan al marcar el primer ramo.
- Código QR de la Malla 2027 listo para imprimir, en PNG de alta resolución y en SVG (`docs/qr`).

### Cambiado

- Nueva bajada "Malla interactiva y planificador académico" en la pantalla de inicio, la
  descripción del sitio y el README.
- Al reiniciar el avance la plataforma vuelve a la pestaña Malla.

## [1.8.1] - 2026-11-27

### Corregido

- Malla 2027 actualizada según el plan de estudios vigente:
  - Investigación Operativa pasa del semestre 7 al 3, y Economía del 3 al 7.
  - Electivo de Formación Integral pasa del semestre 6 al 4, y Electivo de Área de Conocimiento I
    del 4 al 6.
  - Nuevas horas DD y TA en Química, Electromagnetismo, Análisis y Diseño de Algoritmos,
    Inteligencia Artificial, Economía, Redes y Comunicación, Deep Learning, Seguridad Informática y
    Formulación y Evaluación de Proyectos.
  - Estructuras Discretas pasa de 5 a 4 SCT (3 DD y 3 TA) y Sistemas Operativos de 5 a 6 SCT
    (3 DD y 6 TA).
  - Deep Learning pasa al área de Programación y software, y Electivo de Área de Conocimiento II al
    área de Electivos, prácticas y talleres.
  - Los totales de la malla se mantienen: 205 h DD, 275 h TA y 300 SCT.

## [1.8.0] - 2026-11-08

Primera parte de la fase 6: perfil y ritmo del estudiante.

### Agregado

- Horas semanales de docencia directa (DD) y trabajo autónomo (TA) de cada semestre, bajo sus SCT
  en la malla. Al pasar el cursor, enfocarla o tocarla, un cuadro muestra el desglose, el total y
  una nota cuando supera las 48 h semanales de referencia de la ULagos.
- Las mismas horas en el cuadro y la tabla de "Avance por semestre" y en el detalle del PDF.
- Explicación de las horas por semestre en la Guía.

## [1.7.2] - 2026-11-07

### Agregado

- Etiqueta con la versión de la plataforma en el footer, que enlaza al último Release.
- Ícono de GitHub junto a @Vikktor93 en el footer.
- Ícono en el botón "Destacar lo que puedo inscribir".

### Cambiado

- Los porcentajes de avance muestran solo "de avance hacia la Licenciatura" y "de avance hacia el
  Título profesional", sin la línea de SCT.
- El contador de ramos del botón "Ramos para tu semestre" pasa a verde oscuro.
- La pantalla de inicio menciona el Departamento de Ciencias de la Ingeniería.

## [1.7.1] - 2026-11-07

### Cambiado

- Los porcentajes de la barra superior dicen "de avance hacia la Licenciatura" y "de avance hacia
  el Título profesional", con una línea que muestra los SCT aprobados sobre el total de cada hito.
- La nota sobre la Dirección Docente en el panel de inscripción queda más pequeña y separada del
  texto anterior.
- La proyección de egreso se presenta como estimación referencial, en un recuadro con ícono de
  información, en la plataforma y en el PDF.
- El contador de ramos del botón "Ramos para tu semestre" se destaca en amarillo.

## [1.7.0] - 2026-11-07

Completa la fase 5: estadísticas para el estudiante.

### Agregado

- Página "Mis estadísticas" en el informe PDF, entre el resumen y el detalle, con los mismos
  gráficos de la plataforma dibujados en vectores. Como en papel no hay tooltips, cada barra por
  semestre lleva su valor escrito.

### Cambiado

- Los colores del PDF pasan a un módulo propio, compartido por las páginas del informe.

## [1.6.0] - 2026-11-07

Primera parte de la fase 5: estadísticas para el estudiante.

### Agregado

- Pestañas "Malla" y "Mis estadísticas" en la barra de herramientas.
- Vista "Mis estadísticas" con:
  - indicadores circulares de avance hacia la Licenciatura y el Título profesional;
  - proyección mínima de egreso según los créditos pendientes y la cadena de previaturas más larga;
  - los cinco ramos pendientes que más ramos desbloquean;
  - barras apiladas de SCT aprobados y pendientes por semestre, con tooltip y tabla de datos;
  - barras de avance por área de formación.
- Mención de la nueva vista en la Guía.

## [1.5.0] - 2026-11-07

Completa la fase 4: ajustes según la operación de la carrera.

### Agregado

- Reporte de problemas por correo electrónico, para quienes no tienen cuenta de GitHub, con la
  dirección visible y un botón para copiarla.
- Opción de enviar sugerencias por correo electrónico.

### Cambiado

- "Sugerir mejoras" pasa de una tarjeta al final de la página a un botón flotante en la esquina
  inferior derecha, que abre un panel con las opciones de GitHub Discussions y correo electrónico.

## [1.4.1] - 2026-11-06

### Corregido

- La regla del período de dictación se aplicaba a todos los ramos. Ahora los ramos del semestre del
  estudiante se ofrecen siempre, y la regla se aplica solo a los ramos atrasados: un ramo pendiente
  de un semestre impar solo se ofrece cuando el estudiante cursa un semestre impar, y lo mismo con
  los pares.

### Cambiado

- El período ya no se elige ni se sugiere por fecha: se deduce del semestre que cursa el
  estudiante. Se quita el selector de período del panel de inscripción.
- Nuevo estado "Pendiente para otro período" en la malla, el detalle, la Guía y el PDF.

## [1.4.0] - 2026-11-06

Avanza en la fase 4: ajustes según la operación de la carrera.

### Agregado

- Período de dictación de cada asignatura: impares en el primer semestre del año, pares en el
  segundo, y excepciones para inglés, electivos de formación integral, prácticas, anteproyecto y
  proyecto de título, que se dictan en ambos.
- Selector de período en el panel de inscripción, sugerido según la fecha (inscripciones en marzo y
  agosto). Los ramos que se dictan en el otro período se muestran aparte.
- Período de dictación en el detalle de cada asignatura y en el PDF.
- Equivalencias SCT oficiales de la Universidad de Los Lagos en la Guía, con fórmulas y una
  calculadora de horas por asignatura.

## [1.3.0] - 2026-11-06

### Agregado

- Medición anónima de visitas con Vercel Web Analytics, sin cookies.
- Sección de privacidad en el README.

## [1.2.0] - 2026-11-06

### Agregado

- Sección "Sugerir mejoras" al final de la página, que abre una discusión en la categoría Ideas de
  GitHub Discussions.

## [1.1.0] - 2026-11-06

### Agregado

- Modo oscuro, con botón en la barra superior. Por defecto sigue el tema del sistema operativo y
  recuerda la elección del estudiante.

### Cambiado

- La animación del botón Guía queda permanente.
- El logo pasa de PNG a WebP (de 68 KB a 18 KB).

## [1.0.0] - 2026-11-06

Primera versión publicada en https://malla-icinf-ulagos.vercel.app/.

### Agregado

- Malla interactiva para la Malla DU 416 (cohortes 2024 a 2026) y la Malla 2027, con SCT, horas
  de docencia directa y trabajo autónomo, áreas y previaturas.
- Estados de cada ramo, conexiones visuales entre previaturas y panel de detalle por asignatura.
- Avance guardado en el navegador y enlace para compartirlo.
- Panel de inscripción acotado al semestre del estudiante, con ramos atrasados, contador de SCT y
  aviso informativo al superar el tope.
- Informe de avance en PDF, con nombre del estudiante opcional.
- Guía de uso integrada y opción para reportar problemas en GitHub.
- Indicadores de avance hacia la Licenciatura y el Título profesional.

[1.8.1]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.8.1
[1.8.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.8.0
[1.7.2]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.7.2
[1.7.1]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.7.1
[1.7.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.7.0
[1.6.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.6.0
[1.5.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.5.0
[1.4.1]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.4.1
[1.4.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.4.0
[1.3.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.3.0
[1.2.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.2.0
[1.1.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.1.0
[1.0.0]: https://github.com/Vikktor93/malla-icinf-ulagos/releases/tag/v1.0.0
