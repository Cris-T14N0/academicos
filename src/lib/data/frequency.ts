export type FrequencyCourse = {
  code: string;
  name: string;
  teacher: string;
  total: number;
  taught: number;
  absences: number;
};

export const frequencyCourses: FrequencyCourse[] = [
  {
    code: "ESGT-306",
    name: "Tutorial de Curso",
    teacher: "Prof.ª Doutora Ana Rocha",
    total: 30,
    taught: 24,
    absences: 2,
  },
  {
    code: "ESGT-304",
    name: "Engenharia de Software",
    teacher: "Prof. Doutor João Cardoso",
    total: 60,
    taught: 40,
    absences: 10,
  },
  {
    code: "ESGT-301",
    name: "Bases de Dados",
    teacher: "Prof. Doutor Nuno Matos",
    total: 60,
    taught: 35,
    absences: 15,
  },
  {
    code: "ESGT-302",
    name: "Programação II",
    teacher: "Prof.ª Doutora Inês Carvalho",
    total: 60,
    taught: 42,
    absences: 3,
  },
];
