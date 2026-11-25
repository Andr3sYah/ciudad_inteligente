# Metodología propuesta

Calcular tasas de seguridad por 100.000 habitantes únicamente con denominador oficial compatible en periodo y territorio. Mantener el cero observado diferenciado de la ausencia; controlar cobertura y confianza por indicador.

Cada indicador publicable documentará unidad, orientación, rango, función de normalización, periodo, cobertura y versión. Propuesta para el comparador: media ponderada sobre indicadores comparables disponibles, con cobertura calculada como proporción del peso solicitado que se pudo evaluar. Antes de publicar, F6-01 fijará umbrales y reglas de cohorte con datos reales. La percepción ciudadana tendrá fuente y calidad propias.

## Proximidad a paradas

Desde el mapa, activa transporte y marca un punto para consultar las tres paradas más próximas del modo seleccionado. Se calcula la distancia ortodrómica con la fórmula de Haversine de Turf sobre las coordenadas WGS84 publicadas en la capa comunitaria. El cálculo se ejecuta en el navegador. La distancia representa una separación en línea recta y excluye recorridos, tiempos, desniveles y obstáculos.

## Resumen de la zona

La ficha calcula una variación absoluta entre proyecciones de años consecutivos de la misma serie. Cuando falta el año seleccionado, el dato queda ausente. Si solo falta el año anterior, se muestra la proyección sin variación.

Los puntos de transporte se cuentan por modo mediante una prueba punto-en-polígono con Turf. Se excluyen los puntos sobre el borde y en huecos del polígono. El conteo describe la muestra OSM interior al límite mostrado. La fecha corresponde al corte de la capa comunitaria. La seguridad disponible sigue a escala municipal y se enlaza desde la ficha.
