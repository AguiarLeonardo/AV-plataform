import type { Localized } from "../i18n/utils";

export interface SubProduct {
  title: Localized<string>;
  image: string;
  features: Localized<string[]>;
  /** Panorámica equirrectangular para el visor 360 — opcional, no se traduce. Solo residenciales/panorámicos/oficina la tienen hoy; hospitales no tiene imagen todavía. */
  panorama360?: string;
}

export interface ServiceVideo {
  webm: string;
  mp4?: string;
}

export interface ServiceSeo {
  title: Localized<string>;
  description: Localized<string>;
  ogImage?: string;
}

export interface Service {
  slug: string;
  title: Localized<string>;
  shortDescription: Localized<string>;
  fullDescription: Localized<string[]>;
  seo: ServiceSeo;
  images: string[];
  /** Video de detalle sin audio (opcional, compartido ES/EN). Si existe, reemplaza al slider en la vista de detalle; las vistas de listado y el poster siguen usando `images[0]`. */
  video?: ServiceVideo;
  /** Solo ascensores y escaleras-mecanicas lo tienen hoy. La página los renderiza si existen, sin preguntar por slug. */
  subProducts?: SubProduct[];
  /** Encabezado de la sección de subproductos — viaja junto con subProducts porque el texto difiere por servicio (ver servicios/[servicio].astro). */
  subProductsHeading?: Localized<string>;
}

export const services = [
  {
    slug: "ascensores" as const,
    title: { es: "Ascensores", en: "Elevators" },
    shortDescription: {
      es: "Fabricación, instalación, modernización y mantenimiento de sistemas de elevación vertical para edificios residenciales y comerciales.",
      en: "Manufacturing, installation, modernization, and maintenance of vertical elevation systems for residential and commercial buildings.",
    },
    fullDescription: {
      es: [
        "En Asiaven somos fabricantes directos: diseñamos, fabricamos e instalamos sistemas de elevación vertical de última generación bajo los más altos estándares internacionales de seguridad y eficiencia energética. Controlar la fabricación desde origen nos permite adaptar cada ascensor a las exigencias técnicas y arquitectónicas de torres corporativas, conjuntos residenciales, hospitales y centros comerciales, acompañando el proyecto desde la ingeniería inicial hasta la puesta en marcha.",
        "Contamos con programas de modernización que extienden la vida útil de equipos existentes, incorporando tecnología de control inteligente, ahorro energético y mejoras sustanciales en el confort y la seguridad de los usuarios finales.",
        "Nuestro servicio de mantenimiento preventivo y correctivo asegura la continuidad operativa en Caracas, toda Venezuela y EE. UU., con tiempos de respuesta rápidos y personal especializado disponible para atender cualquier eventualidad en la infraestructura vertical de nuestros clientes.",
      ],
      en: [
        "At Asiaven we are direct manufacturers: we design, manufacture, and install state-of-the-art vertical elevation systems built to the highest international standards for safety and energy efficiency. In-house manufacturing allows us to tailor every elevator to the technical and architectural demands of corporate towers, residential complexes, hospitals, and shopping centers, supporting each project from initial engineering through commissioning.",
        "We offer modernization programs that extend the service life of existing equipment, incorporating smart control technology, energy savings, and substantial improvements in end-user comfort and safety.",
        "Our preventive and corrective maintenance service ensures operational continuity across Caracas, nationwide in Venezuela, and in the US, with fast response times and specialized staff available to address any incident in our clients' vertical infrastructure.",
      ],
    },
    seo: {
      title: {
        es: "Fabricantes de Ascensores en Venezuela | Grupo Asiaven",
        en: "Direct Elevator Manufacturers & Installation | Asiaven",
      },
      description: {
        es: "Fabricantes directos de ascensores residenciales, corporativos, panorámicos y hospitalarios. Instalación, modernización y mantenimiento en Venezuela y EE. UU.",
        en: "Direct manufacturers of residential, corporate, panoramic, and hospital elevators. Installation, modernization, and maintenance in Venezuela and the US.",
      },
    },
    images: [
      "/images/corporativo/servicios/ascensores/ascensor-panel.webp",
      "/images/corporativo/servicios/ascensores/ascensor-cabina.webp",
      "/images/corporativo/servicios/ascensores/ascensor-barandas.webp",
    ],
    subProductsHeading: {
      es: "Nuestras Soluciones en Elevación",
      en: "Our Elevation Solutions",
    },
    subProducts: [
      {
        title: { es: "Ascensores Residenciales", en: "Residential Elevators" },
        image: "/images/corporativo/producto-detalle/ascensores-residenciales.webp",
        panorama360: "/images/corporativo/producto-360/ascensores-residenciales.jpg",
        features: {
          es: [
            "Bajo consumo energético",
            "Baja contaminación sónica",
            "Velocidades desde 1 m/s hasta 1,75 m/s",
            "Materiales de cabina de alta calidad",
            "Modernos sistemas de seguridad",
            "Modernos sistemas de operadores de puertas",
            "Innovadores y confiables sistemas electrónicos",
            "Confort durante el recorrido",
            "Reducción de espacios",
          ],
          en: [
            "Low energy consumption",
            "Low noise pollution",
            "Speeds from 1 m/s up to 1.75 m/s",
            "High-quality cabin materials",
            "Modern safety systems",
            "Modern door operator systems",
            "Innovative and reliable electronic systems",
            "Comfort throughout the ride",
            "Reduced space requirements",
          ],
        },
      },
      {
        // Consolidación: "Ascensores de Lujo" se eliminó como tarjeta propia
        // (contenido redundante con este tipo) y sus 3 características
        // premium se agregaron aquí, más el visor 360 que traía (el archivo
        // ascensores-lujo.jpg fue renombrado a ascensores-oficina.jpg).
        title: { es: "Ascensores para Oficina", en: "Office Elevators" },
        image: "/images/corporativo/producto-detalle/ascensores-oficina.webp",
        panorama360: "/images/corporativo/producto-360/ascensores-oficina.jpg",
        features: {
          es: [
            "Bajo consumo energético",
            "Baja contaminación sónica",
            "Alta velocidades de acuerdo a la fosa y los requerimientos",
            "Materiales de cabina de lujo",
            "Modernos sistemas de seguridad",
            "Modernos sistemas de operadores de puertas",
            "Innovadores y confiables sistemas electrónicos",
            "Confort durante el recorrido",
            "Aire acondicionado",
          ],
          en: [
            "Low energy consumption",
            "Low noise pollution",
            "High speeds according to shaft pit and requirements",
            "Luxury cabin materials",
            "Modern safety systems",
            "Modern door operator systems",
            "Innovative and reliable electronic systems",
            "Comfort throughout the ride",
            "Air conditioning",
          ],
        },
      },
      {
        title: { es: "Ascensores Panorámicos", en: "Panoramic Elevators" },
        image: "/images/corporativo/producto-detalle/ascensores-panoramicos.webp",
        panorama360: "/images/corporativo/producto-360/ascensores-panoramicos.jpg",
        features: {
          es: [
            "Bajo consumo energético",
            "Baja contaminación sónica",
            "Velocidad acorde al diseño",
            "Materiales de cabina panorámica de lujo",
            "Modernos sistemas de seguridad",
            "Modernos sistemas de operadores de puertas",
            "Innovadores y confiables sistemas electrónicos",
            "Confort durante el recorrido",
          ],
          en: [
            "Low energy consumption",
            "Low noise pollution",
            "Speed suited to the design",
            "Luxury panoramic cabin materials",
            "Modern safety systems",
            "Modern door operator systems",
            "Innovative and reliable electronic systems",
            "Comfort throughout the ride",
          ],
        },
      },
      {
        title: { es: "Ascensores para Hospitales", en: "Hospital Elevators" },
        image: "/images/corporativo/producto-detalle/ascensores-hospitales.webp",
        features: {
          es: [
            "Ascensores Desarrollados para Hospitales",
            "Tamaño ideal de cabina (Traslado de Pacientes en Cama)",
            "Programa especial de Recorrido (Tiempo de apertura de puertas y tiempo de arrancada y frenado)",
            "Poco servicio de mantenimiento (Evitando: Fuera de Servicio)",
            "Componentes de Alta Rotación",
            "Los mejores componentes para brindarle el confort requerido durante el uso del ascensor",
          ],
          en: [
            "Elevators developed specifically for hospitals",
            "Ideal cabin size (for transporting patients on beds)",
            "Special travel program (door opening time and start/braking time)",
            "Low maintenance requirements (minimizing out-of-service time)",
            "High-rotation components",
            "The best components to provide the comfort required during elevator use",
          ],
        },
      },
    ],
  },
  {
    slug: "escaleras-mecanicas" as const,
    title: { es: "Escaleras Mecánicas", en: "Escalators" },
    shortDescription: {
      es: "Fabricación, instalación y mantenimiento de escaleras y rampas mecánicas para centros comerciales, aeropuertos y alto tráfico peatonal.",
      en: "Manufacturing, installation, and maintenance of escalators and moving walkways for shopping centers, airports, and high-traffic spaces.",
    },
    fullDescription: {
      es: [
        "Como fabricantes directos de sistemas de movilidad mecánica, diseñamos, fabricamos e instalamos escaleras mecánicas y pasillos rodantes concebidos para operar de forma continua en entornos de alto tráfico peatonal, como aeropuertos, centros comerciales y estaciones de transporte masivo.",
        "Cada unidad sale de nuestra línea de producción con tecnología de última generación en materia de seguridad, integrando sistemas de frenado inteligente, sensores de sobrecarga y componentes de alta durabilidad que reducen significativamente el tiempo de inactividad.",
        "El plan de mantenimiento preventivo que ofrecemos está diseñado para maximizar la vida útil de los equipos, minimizando interrupciones operativas y garantizando el cumplimiento de las normativas técnicas vigentes en cada país donde operamos.",
      ],
      en: [
        "As direct manufacturers of mechanical mobility systems, we design, manufacture, and install escalators and moving walkways engineered for continuous operation in high pedestrian-traffic environments such as airports, shopping centers, and mass transit stations.",
        "Every unit leaves our production line equipped with the latest safety technology, integrating smart braking systems, overload sensors, and high-durability components that significantly reduce downtime.",
        "Our preventive maintenance plan is designed to maximize equipment lifespan, minimizing operational interruptions and ensuring compliance with current technical regulations in every country where we operate.",
      ],
    },
    seo: {
      title: {
        es: "Fabricantes de Escaleras Mecánicas | Grupo Asiaven B2B",
        en: "Direct Escalator & Moving Walkway Manufacturers | Asiaven",
      },
      description: {
        es: "Fabricantes directos de escaleras mecánicas y rampas móviles para centros comerciales, aeropuertos y alto tráfico. Instalación y mantenimiento integral.",
        en: "Direct manufacturers of escalators and moving walkways for shopping centers, airports, and high-traffic spaces. Full installation and maintenance.",
      },
    },
    images: [
      "/images/corporativo/servicios/escaleras-mecanicas/escalera-centro-comercial.webp",
      "/images/corporativo/servicios/escaleras-mecanicas/escalera-peldanos.webp",
      "/images/corporativo/servicios/escaleras-mecanicas/rampa-mecanica.webp",
    ],
    video: {
      webm: "/videos/servicio-escaleras.webm",
      mp4: "/videos/servicio-escaleras.mp4",
    },
    subProductsHeading: {
      es: "Nuestros Sistemas de Movilidad",
      en: "Our Mobility Systems",
    },
    subProducts: [
      {
        title: { es: "Escaleras Mecánicas", en: "Escalators" },
        image: "/images/corporativo/producto-detalle/escaleras-mecanicas-tramo.webp",
        features: {
          es: [
            "Flexibles y Personalizables: Se adaptan a cualquier espacio y se pueden diseñar a medida.",
            "Directas y Eficientes: Llevan a los usuarios directamente a su destino.",
            "Modulares: Se pueden combinar con otros sistemas de transporte.",
            "Seguras: Incorporan sistemas de seguridad de última generación.",
            "Estéticas: Se integran perfectamente en cualquier entorno.",
          ],
          en: [
            "Flexible and Customizable: They adapt to any space and can be custom-designed.",
            "Direct and Efficient: They take users straight to their destination.",
            "Modular: They can be combined with other transport systems.",
            "Safe: They incorporate the latest-generation safety systems.",
            "Aesthetic: They integrate seamlessly into any environment.",
          ],
        },
      },
      {
        title: { es: "Rampas Mecánicas", en: "Moving Walkways" },
        image: "/images/corporativo/producto-detalle/rampas-mecanicas.webp",
        features: {
          es: [
            "Inclusivas: Permiten el acceso a todos, especialmente a personas con movilidad reducida.",
            "Versátiles: Se adaptan a distintos espacios y necesidades.",
            "Seguras: Garantizan un desplazamiento sin riesgos.",
            "Personalizables: Se ajustan a cualquier estilo arquitectónico.",
          ],
          en: [
            "Inclusive: They provide access for everyone, especially people with reduced mobility.",
            "Versatile: They adapt to different spaces and needs.",
            "Safe: They ensure risk-free movement.",
            "Customizable: They adjust to any architectural style.",
          ],
        },
      },
    ],
  },
  {
    slug: "tecnologia-y-telecomunicaciones" as const,
    title: { es: "Tecnología y Telecomunicaciones", en: "Technology & Telecommunications" },
    shortDescription: {
      es: "Soluciones tecnológicas avanzadas en telecomunicaciones e infraestructura digital para empresas.",
      en: "Advanced technology solutions in telecommunications and digital infrastructure for businesses.",
    },
    fullDescription: {
      es: [
        "Diseñamos e implementamos infraestructura de telecomunicaciones y conectividad digital adaptada a las necesidades de operaciones industriales y corporativas de alto nivel, integrando estándares internacionales de calidad.",
        "Nuestro portafolio incluye redes de datos, sistemas de video vigilancia, conectividad inalámbrica y proyectos de transformación digital que permiten a nuestros clientes optimizar sus procesos y mejorar la toma de decisiones.",
        "Acompañamos a cada organización en su hoja de ruta tecnológica, desde el diagnóstico inicial hasta la implementación y soporte continuo, asegurando escalabilidad y seguridad en cada solución desplegada.",
      ],
      en: [
        "We design and implement telecommunications infrastructure and digital connectivity tailored to the needs of high-level industrial and corporate operations, integrating international quality standards.",
        "Our portfolio includes data networks, video surveillance systems, wireless connectivity, and digital transformation projects that help our clients optimize their processes and improve decision-making.",
        "We guide every organization along its technology roadmap, from initial assessment through implementation and ongoing support, ensuring scalability and security in every solution we deploy.",
      ],
    },
    seo: {
      title: {
        es: "Tecnología, Redes y Equipos Corporativos | Asiaven B2B",
        en: "Corporate Technology, Networks & Hardware | Asiaven B2B",
      },
      description: {
        es: "Soluciones en telecomunicaciones, redes corporativas, videovigilancia y equipamiento tecnológico con garantía integral de 3 años para empresas.",
        en: "Enterprise telecommunications, data networks, video surveillance, and corporate hardware solutions backed by a 3-year comprehensive warranty.",
      },
    },
    images: [
      "/images/corporativo/servicios/tecnologia-y-telecomunicaciones/sala-servidores-racks.webp",
      "/images/corporativo/servicios/tecnologia-y-telecomunicaciones/pantalla-led.webp",
      "/images/corporativo/servicios/tecnologia-y-telecomunicaciones/switch-redes.webp",
    ],
    video: {
      webm: "/videos/servicio-tecnologia.webm",
      mp4: "/videos/servicio-tecnologia.mp4",
    },
  },
  {
    slug: "envases" as const,
    title: { es: "Envases", en: "Packaging" },
    shortDescription: {
      es: "Fabricación y distribución de envases de aluminio de alta calidad para la industria alimentaria y de bebidas.",
      en: "Manufacturing and distribution of high-quality aluminum packaging for the food and beverage industry.",
    },
    fullDescription: {
      es: [
        "Fabricamos y distribuimos envases de aluminio de alta calidad, diseñados para cumplir con los estrictos estándares sanitarios y de resistencia exigidos por las marcas líderes de la industria alimentaria y de bebidas.",
        "Nuestra capacidad de producción está respaldada por controles de calidad en cada etapa del proceso, garantizando consistencia dimensional, hermeticidad y durabilidad en cada lote fabricado.",
        "Ofrecemos soluciones de envasado flexibles y escalables, adaptadas al volumen y requerimientos específicos de cada cliente, con tiempos de entrega competitivos y trazabilidad completa del producto.",
      ],
      en: [
        "We manufacture and distribute high-quality aluminum packaging, designed to meet the strict sanitary and strength standards required by leading food and beverage brands.",
        "Our production capacity is backed by quality controls at every stage of the process, ensuring dimensional consistency, sealing integrity, and durability in every batch manufactured.",
        "We offer flexible, scalable packaging solutions tailored to each client's specific volume and requirements, with competitive delivery times and complete product traceability.",
      ],
    },
    seo: {
      title: {
        es: "Fabricación de Envases y Latas de Aluminio | Asiaven",
        en: "Aluminum Packaging & Can Manufacturing | Asiaven",
      },
      description: {
        es: "Fabricación y distribución de latas y envases de aluminio para la industria alimentaria y de bebidas con estándares sanitarios y trazabilidad total.",
        en: "Manufacturing and distribution of aluminum cans and packaging for the food and beverage industry with strict sanitary standards and traceability.",
      },
    },
    images: [
      "/images/corporativo/servicios/envases/linea-produccion-latas-1.webp",
      "/images/corporativo/servicios/envases/linea-produccion-latas-2.webp",
      "/images/corporativo/servicios/envases/linea-produccion-latas-3.webp",
    ],
  },
  {
    slug: "construccion" as const,
    title: { es: "Construcción", en: "Construction" },
    shortDescription: {
      es: "Proyectos de construcción civil e infraestructura con los más altos estándares de calidad internacional.",
      en: "Civil construction and infrastructure projects built to the highest international quality standards.",
    },
    fullDescription: {
      es: [
        "Gestionamos proyectos de construcción civil e infraestructura corporativa e industrial, aplicando rigurosos controles de seguridad, cronograma y calidad en cada etapa, desde la planificación hasta la entrega final.",
        "Nuestro equipo de ingeniería trabaja con metodologías internacionales de gestión de proyectos, coordinando de forma eficiente a contratistas, proveedores y equipos multidisciplinarios para cumplir con los plazos establecidos.",
        "Priorizamos la seguridad ocupacional y el cumplimiento normativo en cada obra, ofreciendo a nuestros clientes la tranquilidad de trabajar con un socio confiable y con experiencia comprobada en proyectos de gran envergadura.",
      ],
      en: [
        "We manage civil construction and corporate/industrial infrastructure projects, applying rigorous safety, schedule, and quality controls at every stage, from planning through final delivery.",
        "Our engineering team works with international project management methodologies, efficiently coordinating contractors, suppliers, and multidisciplinary teams to meet established deadlines.",
        "We prioritize occupational safety and regulatory compliance on every site, giving our clients the peace of mind of working with a reliable partner with proven experience in large-scale projects.",
      ],
    },
    seo: {
      title: {
        es: "Construcción Civil e Infraestructura Industrial | Asiaven",
        en: "Civil Construction & Industrial Infrastructure | Asiaven",
      },
      description: {
        es: "Gestión integral de proyectos de construcción civil e infraestructura corporativa e industrial bajo estándares internacionales de seguridad y calidad.",
        en: "Comprehensive civil construction and corporate/industrial infrastructure project management built to international safety and quality standards.",
      },
    },
    images: [
      "/images/corporativo/servicios/construccion/obra-en-construccion.webp",
      "/images/corporativo/servicios/construccion/obra-en-construccion2.webp",
      "/images/corporativo/servicios/construccion/obra-en-construccion3.webp",
    ],
  },
  {
    slug: "recipientes-gas-licuado" as const,
    title: { es: "Recipientes de Gas Licuado", en: "Liquefied Gas Containers" },
    shortDescription: {
      es: "Fabricación y suministro de cilindros industriales certificados para el almacenamiento y distribución de gas licuado.",
      en: "Manufacturing and supply of certified industrial cylinders for the storage and distribution of liquefied gas.",
    },
    fullDescription: {
      es: [
        "Fabricamos y suministramos cilindros industriales certificados para el almacenamiento y distribución de gas licuado, cumpliendo con las normas técnicas internacionales de seguridad más exigentes del sector.",
        "Cada recipiente es sometido a rigurosas pruebas de presión y control de calidad antes de salir de nuestras instalaciones, garantizando confiabilidad en su uso dentro de entornos energéticos, industriales y domésticos.",
        "Contamos con capacidad de producción a gran escala y asesoría técnica especializada, acompañando a nuestros clientes en la selección de la solución más adecuada para sus necesidades de almacenamiento y transporte de gas.",
      ],
      en: [
        "We manufacture and supply certified industrial cylinders for the storage and distribution of liquefied gas, meeting the sector's most demanding international technical safety standards.",
        "Every container undergoes rigorous pressure testing and quality control before leaving our facilities, ensuring reliability for use in energy, industrial, and domestic settings.",
        "We have large-scale production capacity and specialized technical advisory services, guiding our clients in selecting the best solution for their gas storage and transport needs.",
      ],
    },
    seo: {
      title: {
        es: "Cilindros y Recipientes de Gas Licuado | Asiaven B2B",
        en: "Certified Liquefied Gas Cylinders (LPG) | Asiaven",
      },
      description: {
        es: "Fabricación y suministro mayorista de cilindros industriales certificados para almacenamiento y distribución de gas licuado para distribuidores.",
        en: "Manufacturing and wholesale supply of certified industrial cylinders for liquefied gas storage and distribution, exclusively for distributors.",
      },
    },
    images: [
      "/images/corporativo/servicios/recipientes-gas-licuado/cilindro-gas-industrial.webp",
      "/images/corporativo/servicios/recipientes-gas-licuado/tanque-gas-industrial.webp",
      "/images/corporativo/servicios/recipientes-gas-licuado/cilindros-gas.webp",
    ],
  },
  {
    slug: "compras-internacionales" as const,
    title: { es: "Compras Internacionales", en: "International Procurement" },
    shortDescription: {
      es: "Gestión integral de importación y distribución de productos desde el continente asiático.",
      en: "Comprehensive management of importing and distributing products from Asia.",
    },
    fullDescription: {
      es: [
        "Facilitamos el acceso de nuestros clientes corporativos a los mercados de manufactura asiática mediante un servicio integral de compras internacionales, que abarca la negociación directa con fabricantes certificados hasta la entrega final en destino.",
        "Nuestro equipo gestiona el proceso logístico y aduanero de principio a fin, incluyendo control de calidad en origen, consolidación de carga y trazabilidad completa de cada embarque, reduciendo tiempos y costos operativos.",
        "Trabajamos con una red consolidada de proveedores en Asia, lo que nos permite ofrecer condiciones comerciales competitivas y garantizar la continuidad del suministro para proyectos industriales y comerciales de gran escala.",
      ],
      en: [
        "We give our corporate clients access to Asian manufacturing markets through a comprehensive international procurement service, covering everything from direct negotiation with certified manufacturers to final delivery at destination.",
        "Our team manages the logistics and customs process from start to finish, including quality control at origin, cargo consolidation, and complete traceability of every shipment, reducing operating times and costs.",
        "We work with a well-established network of suppliers in Asia, allowing us to offer competitive commercial terms and guarantee supply continuity for large-scale industrial and commercial projects.",
      ],
    },
    seo: {
      title: {
        es: "Compras Internacionales e Importación Asia | Asiaven",
        en: "International Procurement & Asia Sourcing | Asiaven",
      },
      description: {
        es: "Gestión integral de compras internacionales e importación desde Asia: negociación con fabricantes certificados, control de calidad y logística aduanera.",
        en: "End-to-end international procurement and sourcing from Asia: direct manufacturer negotiation, quality control at origin, and customs logistics.",
      },
    },
    images: [
      "/images/corporativo/servicios/compras-internacionales/puerto-contenedores.webp",
      "/images/corporativo/servicios/compras-internacionales/contenedor.webp",
      "/images/corporativo/servicios/compras-internacionales/camion-puerto.webp",
    ],
  },
] satisfies Service[];
