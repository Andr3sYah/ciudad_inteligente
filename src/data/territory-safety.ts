export const territorySafetySource = "https://www.medellin.gov.co/es/wp-content/uploads/2026/10/Balance-delictivo-y-operativo-semana-41-2026.pdf";

// Denuncias de hurto a personas, página 4 del balance, del 1 de enero al 9 de octubre.
// Los totales de 18.066 y 19.077 incluyen 58 y 84 denuncias sin territorio, respectivamente.
export const personalTheftReports: Readonly<Partial<Record<string, readonly [number, number]>>> = {
  "comuna:01": [171, 166],
  "comuna:02": [194, 173],
  "comuna:03": [329, 359],
  "comuna:04": [910, 994],
  "comuna:05": [804, 1019],
  "comuna:06": [350, 281],
  "comuna:07": [739, 841],
  "comuna:08": [410, 437],
  "comuna:09": [789, 684],
  "comuna:10": [4902, 5147],
  "comuna:11": [2627, 2418],
  "comuna:12": [690, 688],
  "comuna:13": [329, 296],
  "comuna:14": [2333, 2973],
  "comuna:15": [688, 719],
  "comuna:16": [1148, 1371],
  "corregimiento:50": [8, 8],
  "corregimiento:60": [187, 171],
  "corregimiento:70": [94, 35],
  "corregimiento:80": [173, 116],
  "corregimiento:90": [133, 97],
};

// Balance SISC, semana 41 de 2026, sección 9 de Homicidios.
// Casos del 1 de enero al 9 de octubre de cada año. Totales: 260 y 186.
export const territorialHomicides: Readonly<Record<string, readonly [number, number]>> = {
  "comuna:01": [15, 12],
  "comuna:02": [6, 5],
  "comuna:03": [24, 10],
  "comuna:04": [22, 17],
  "comuna:05": [10, 10],
  "comuna:06": [7, 7],
  "comuna:07": [9, 10],
  "comuna:08": [17, 9],
  "comuna:09": [8, 7],
  "comuna:10": [48, 43],
  "comuna:11": [19, 7],
  "comuna:12": [6, 2],
  "comuna:13": [16, 10],
  "comuna:14": [3, 1],
  "comuna:15": [7, 5],
  "comuna:16": [15, 12],
  "corregimiento:50": [3, 3],
  "corregimiento:60": [8, 10],
  "corregimiento:70": [6, 0],
  "corregimiento:80": [7, 3],
  "corregimiento:90": [4, 3],
};

// Denuncias de hurto a residencias, página 7 del mismo balance.
// El total municipal incluye 2 casos sin zona en 2025 y 1 en 2026.
export const residentialTheftReports: Readonly<Partial<Record<string, readonly [number, number]>>> = {
  "comuna:01": [22, 22],
  "comuna:02": [17, 22],
  "comuna:03": [47, 38],
  "comuna:04": [54, 57],
  "comuna:05": [37, 32],
  "comuna:06": [30, 32],
  "comuna:07": [68, 59],
  "comuna:08": [43, 53],
  "comuna:09": [49, 49],
  "comuna:10": [77, 72],
  "comuna:11": [199, 128],
  "comuna:12": [97, 72],
  "comuna:13": [57, 42],
  "comuna:14": [169, 156],
  "comuna:15": [38, 44],
  "comuna:16": [147, 120],
  "corregimiento:50": [4, 0],
  "corregimiento:60": [23, 25],
  "corregimiento:70": [4, 15],
  "corregimiento:80": [24, 18],
  "corregimiento:90": [22, 21],
};
