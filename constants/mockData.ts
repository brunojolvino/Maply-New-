export const AVATAR_URL = 'https://i.pravatar.cc/150?img=12';

export const categories = [
  { id: '1', label: 'Restaurantes', icon: 'restaurant' },
  { id: '2', label: 'Farmácias', icon: 'medical-services' },
  { id: '3', label: 'Serviços', icon: 'build' },
  { id: '4', label: 'Mercados', icon: 'shopping-basket' },
  { id: '5', label: 'Postos', icon: 'local-gas-station' },
  { id: '6', label: 'Pet Shops', icon: 'pets' },
  { id: '7', label: 'Academias', icon: 'fitness-center' },
] as const;

export const banners = [
  {
    id: 'b1',
    title: '20% OFF no Almoço',
    subtitle: 'Em restaurantes selecionados próximos a você.',
    badge: 'Oferta Especial',
    badgeColor: '#fcd400',
    badgeTextColor: '#041627',
    cta: 'Aproveitar agora',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdtK6LwfVPTUon9mozL2aUHmic1rTmLin4XS9VBYBtDiJ9y1jTK82PdKGTmVjZYdT52kut567U7jHaRJGNF9ApE07UWhwX181AA6v77Z96K2zlmTFikLyX7R3zyW3IsjkbMUXTeEet6Z5p-g7HBGTxczn7CzgD1Le1fRpdHrSQ-hhcXEHsGmJ4Cug9KA7vy9RMd3lBqRvhBL_3PhjtQoUiSOImZL08peosK0-Tr5Re8YhKJbI6M36P0_s-4QZUmubDePz-oOzuD_c',
  },
  {
    id: 'b2',
    title: 'Serviços Premium',
    subtitle: 'Encontre os melhores profissionais perto de você.',
    badge: 'Novidade',
    badgeColor: '#ffdad5',
    badgeTextColor: '#410001',
    cta: 'Ver todos',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBiP_LnosIGzRr1bFeaiceBe-2vJwHRPBt3k2RpfcRh779O7ut9y3_mL9eAJAmdXj6RJHvHTjhcxcXrpG1U5i2M1urKHUHFASRAMKbBhW1ZU0rrFp-GC_gqkD8uzr0cQi9Mg3VX9mfaZKCd8iT8geFfR8yf8RqHQTaHYdXvCvwbSoL6llHuft3JQjdkUHWpiVVNLs3MTZ6DfIP7dAzLrQ9_yK0_RbyUf42fyquOt7qG2yTNVjmZ16JxmtTjDMVSgmzmkqT-rSVBU58',
  },
];

export const places = [
  {
    id: 'p1',
    name: 'Le Petit Bistro',
    rating: 4.9,
    price: '$$',
    distance: '800m',
    category: 'Francês',
    tags: ['ABERTO', 'MAIS AVALIADO'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBBj4Xn9-qzZTmknJjnnpBeDutlT00p20Z3CpzaaN83fqX0wGY73ypZChFzNkrgDTMebfHN9iCtcewMYsaXTWxQcF7n43E6nBA6eGm52TwaW-VdzOHi0k0XCl-QYYbw4g0GkEd-0YPVtJEBQAu77wVRqiIYWFmSDRBNCd1m2SVp6ZabQb88LpgGoRCLBu4JIB8MrzFYDWkwVDmPXJtMSWepdxrLogdcm8O0IbWXAu7xLuTtdhyCGnwskMWzHSjkru4t1rvIgdC_PEI',
  },
  {
    id: 'p2',
    name: 'Urban Grill House',
    rating: 4.7,
    price: '$$$',
    distance: '1.2km',
    category: 'Churrasco',
    tags: ['ABERTO', 'POPULAR'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD5P8PJ5INOan6fS8k3s-WKZlwiP9mUMTefcO5a-VLtwoj_4xht8czsXDcVP7YJVW-EOMVJeD0YJb1koSMUx558Sek2LGx7w30HLMyc8GShduLP0Z4eTzmsoSS3Mfhffem0ZKyuLxv16idtK65di41izsqNheT5GJFA1jCUbUQgD80EQNM8Zn-U_I7LfU0zXaT5jzgR90xtOCGRhFDJIKsUoYHW28uEwCAT32DYHceVdsuZHGkZCa_Mlmp3OkCR0FA5NEx3WkXR_xs',
  },
  {
    id: 'p3',
    name: 'Drogaria Central',
    rating: 4.5,
    price: '$',
    distance: '300m',
    category: 'Saúde',
    tags: ['24 HORAS', 'ENTREGA RÁPIDA'],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCH7k2qXa5YdyXrIZaC3gPeEYqjk1sfg9rtQn1e5vC6poqSrBPphQcUbgyF8FjNqeJObyWW6ZeuyilhB5KqcwgFRWaLmW6JVZDVOYZ_hrejRzmPtz79KlC96nC1QXkNg3Fk_Fzm1-fol9E6u1yQgiLEwLP48Vc-mrqUnJUn6EQtXgmP85mOQ7JU3uxRrfu08p6wNWV6Y80enCoKfHgzvXegmcG_OHHqNRS3qsNW66O0PQFqcKR8KguqReQGSzyR_NsspBXRpANgWxI',
  },
];

export const searchResults = [
  {
    id: 's1',
    name: 'Design Hub Pro',
    rating: 4.9,
    subtitle: 'Consultoria de Branding & Design',
    tags: [
      { label: 'Branding', color: '#ffdad5', textColor: '#410001' },
      { label: 'UI/UX', color: '#cfe5ff', textColor: '#001d36' },
      { label: 'Disponível agora', color: '#d4f0d0', textColor: '#0a5a14', dot: true },
    ],
    distance: '0.8 km',
    price: 'R$ 150/hora',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAzTKTo9SaevXCsCxo6w_qWsib5hUW_Co0bbf03GYlgTrSmAHCFQt3TKcve3eosuQV9BlDRNv2dugUy0IhnIzSPNeDLDNZObELL0xUtQW26pNBw-_G3u4X_ba2IgLQ4xVSM7p4u83EGdpakfioqpTe8iPHLDAE0dmfV22Qxzi0LCAUBUKFZjbZv21C3tZVQ1isJsg13L4pxn8u9bWUDs4t8tVDwBzcePtGfK_jjgUrPzTlXkBDSt421IrA8WjR9pq1KJGh0alPmep0',
  },
  {
    id: 's2',
    name: 'Nexus Fitness Elite',
    rating: 4.7,
    subtitle: 'Treinamento Personalizado & Yoga',
    tags: [
      { label: 'Saúde', color: '#ffdad5', textColor: '#410001' },
      { label: 'Treino', color: '#cfe5ff', textColor: '#001d36' },
      { label: 'Disponível agora', color: '#d4f0d0', textColor: '#0a5a14', dot: true },
    ],
    distance: '2.4 km',
    price: 'R$ 120/sessão',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFpdu7ygHu2QDpKjwDn82jyseUPnvPGP5CkZAlTRHqBghUHypkRUbcJMm6Li0PtDnaXqOdkjARyOkLpKy6hHmk5I2m5Eq7IXS-ln9vsm6gKZp1RqJHHoI4ze4Yf7fH-D3Y6HUyW7QzrOQ9qYVCWni61YcloRS1Uf2KpmY0r0x6fo_TOqlVAVoxV_zqgY4YGNxGegoI7VKU-2B1Fm9PMZEJrvzB5c4nFjipf1nQgoV72gxotQd_zC-wqI90VDtQ2bAwyzo5_h9prNA',
  },
  {
    id: 's3',
    name: 'TechResolve Solutions',
    rating: 5.0,
    subtitle: 'Suporte Técnico Especializado',
    tags: [
      { label: 'Remoto', color: '#ffdad5', textColor: '#410001' },
      { label: 'TI', color: '#cfe5ff', textColor: '#001d36' },
      { label: 'Disponível agora', color: '#d4f0d0', textColor: '#0a5a14', dot: true },
    ],
    distance: 'Disponível online',
    price: 'R$ 85/chamado',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB51l9juxBf8vINTrxJO-dl97ID7qySdtw7vApFLWSWSOgptCVsgqiNnIly1BR4G4qOMsE_MZ3FT-jOfaHm7-EvMxzfP0B7NFKbX7wSFCL2atIR_sBwOEKqh9qTPS92Wn9odCzMXZNr-Ybioss-4y6jfWlrbs5NeraGgWoBM3zGNLP2zHbXo6yZ3XGKA-Lu7mFs1wxOhi83btJyFKQ1553N0ND2OCBhlX3IUV5i-i1AezNZZRQK8duocDd92TiICY8uYxOY1ZhvDmE',
  },
];

export const filterChips = [
  { id: 'f1', label: 'Filtros', active: true, icon: 'tune' as const },
  { id: 'f2', label: 'Aberto agora', active: false },
  { id: 'f3', label: 'Disponível agora', active: false },
  { id: 'f4', label: 'Melhor avaliado', active: false },
  { id: 'f5', label: 'Preço', active: false },
  { id: 'f6', label: 'Distância', active: false },
];

export const savedItems = [
  {
    id: 'sv1',
    category: 'Arquitetura & Design',
    name: 'Studio Arkhos',
    rating: 4.9,
    description: 'Design de interiores residencial de alto padrão e consultoria arquitetônica.',
    price: 'R$ 250/hr',
    available: true,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMMVU0Kw3VpTvcaKnq3x8lzTdXhabR90cdCOV6DzcLeYcSw3jgmyLQXCjicJPIpKieNwlcjYFb8KHOgHSy0-EJ8cY6XbMbcLLrnU5VQrQYaZN5ClUix0NO2yFgMBVnhLo_3F8q__U5F0wYQ0sBMJj467vNJJm_A2npfEC7ByxTm1QpembiKJeuWNNtjUqiKZ6gm_jsMgBogTaMSIJuCVVDdFvmfplWJnlu8Vtky20S9dokqjwtQ3k43sVE8QsLl9w8e1CbGLbn7JY',
  },
  {
    id: 'sv2',
    category: 'Bem-estar',
    name: 'Zenit Massoterapia',
    rating: 4.8,
    description: 'Especialistas em massagem relaxante e desportiva no conforto do seu escritório ou casa.',
    price: 'R$ 180/sessão',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBpwR5ySHqLXTOAlyPGt6W84PWW4mj2yg0FG09H6k9X8tvIJ3x4GgwZ3l5XN09fJX3hEJGOtI-WA8BcakK7ZSEDc7XoeYPiu5MwEPNRCgjRCRUEzUQEWNuwrBsylbJj7t5yQCiPsosXLPjdiQ1yWzxA8w6YQ-xBbmMQzRkCpC0oLEXOg1UEULJ2PUGKrzGhELQPa3drTOEIAW22ddZ0VRF5eau3qJSDi5xuYYPnh_anlIQkzFKszwuoEbROZO0jqTLmkBX4qdYpg4',
  },
  {
    id: 'sv3',
    category: 'Suporte Tech',
    name: 'ByteFix Solutions',
    rating: 5.0,
    description: 'Reparo expresso de notebooks e consultoria em segurança digital para freelancers.',
    price: 'R$ 120/visita',
    available: true,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBw8D0ce2moWvUwFtGM5oFOmL5L16U3F9C2BjSrBfuFDJZiTQN5BqOfo-67YffnxTKmrR1fUz9Upv8D-Avhn0DliXsHR530S__xPGcm_TTFOX6oZsXsHRS4705AtCt2YYmbPxPH-0qUa31eYkoI0fcx7DWT6jZJfsTpS0rkxNH7MgzMkftTr7MtFRUMq9jTRUfvO8AVz3m_SJbPhCGraPQb1Vd8cjziKXi3NUB_fPBTQ4ScaUueZKFc25_5eCCoLO_nbbcfc-Ha0Eo',
  },
  {
    id: 'sv4',
    category: 'Business',
    name: 'Growth Hub Consulting',
    rating: 4.7,
    description: 'Consultoria de marketing digital e estratégias de crescimento para pequenas empresas.',
    price: 'R$ 300/sessão',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCMSBD8lyAX9vLy7DwYft89E-a4rVBI1vTv6PtyxH_oIi2mrBE_lEtKjmpL-GLx4k8dMDj3d3e8rxDLyQXlIMrNsvuP0XaCr1TPxVxi8lVefogetLlQzwm7LVML8nb3jJ2csXEcvEqc61drp4b_RzeJGqc6dIKKvcOp03MTgsUTe0GGb_HRqQRt35FJ9ac7XPavQQtWV_tTU4v1p9KzR9_g_NmUQ6XBHuWdbzqAZS80rNw4DiI6HTRKJGF-IdnlLZIQHzo1mspcl_c',
  },
  {
    id: 'sv5',
    category: 'Jurídico',
    name: 'Silva & Associados',
    rating: 4.9,
    description: 'Assessoria jurídica para contratos de tecnologia e propriedade intelectual.',
    price: 'R$ 450/hr',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnOilyG-DDaLz9IxpmedbCDBVUT-XWuy_UGf-GJybnB7Jr1VeinWLph9ENnKu5yKiqDXXHcYvO77GoZdx2upEXNDeZi_veFAOQLz7oZaymb2DkPCWdBPoR_dLBmeo3kyHtsecmp6mPdUT-s5MIytob2ACNqUvMfwcTu-MIp3Ow5AIybv7ZQUJ7wPmdQhT3YuY6gCpR49VVrnlGV6tCo5v2zPsTrYEukqd5WJIXsJ2BPoVc03YD7dIh8PgBHVkIA-fXWM0UO07y8OU',
  },
  {
    id: 'sv6',
    category: 'Beleza',
    name: 'Lumina Hair Studio',
    rating: 4.6,
    description: 'Cortes estilizados e tratamentos capilares com produtos orgânicos importados.',
    price: 'R$ 150/serviço',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC70gt8qyRLZzPHU1NRRm-JlqhngLxGKzMbcbxwJdp7WG-aES4CeQNRThFdY-AX-YnlSWKe1W3hO8cJDtS7N-sIVw-7D9cEwhJef-9dFE5P60afwXdkaEvkk9_q2jB_KDyXTy5Us78LC2-qDdxT-XB_OR1Or_TOlNLtuhCDAAWLaAH6EEFYoxPnwHWwCwVpmfrjt4NDKeUjWPqdsciuCMQA84BkKxXnCh-M1iTrtWXbQI6qznHy_5c3sgG_fbnXF6V2HVOJy6jZAxk',
  },
];
