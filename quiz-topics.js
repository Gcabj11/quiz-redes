const QUIZ_TOPICS = Object.freeze({
  arquitectura: {
    id: 'arquitectura',
    title: 'Arquitectura de Redes',
    file: 'redes_de_datos_arquitectura_de_redes_editado.json',
    summary: 'Modelos OSI / TCP/IP',
    parcial: 1
  },
  'acceso-medio': {
    id: 'acceso-medio',
    title: 'Capa de acceso al medio',
    file: 'redes_de_datos_capa_de_acceso_al_medio_editado.json',
    summary: 'CSMA/CD, Ethernet, MAC',
    parcial: 1
  },
  ipv4: {
    id: 'ipv4',
    title: 'IPv4',
    file: 'redes_de_datos_ipv4_editado.json',
    summary: 'Subnetting, VLSM, Clases',
    parcial: 1
  },
  unidad1: {
    id: 'unidad1',
    title: 'Fundamentos de redes',
    file: 'redes_de_datos_unidad_1_editado.json',
    summary: 'Arquitectura, modelos y conceptos',
    parcial: 1
  },
  unidad2: {
    id: 'unidad2',
    title: 'Enlace de datos y conmutación',
    file: 'redes_de_datos_unidad_2_editado.json',
    summary: 'Tramas, Ethernet y switching',
    parcial: 1
  },
  unidad3: {
    id: 'unidad3',
    title: 'Capa de Red y enrutamiento',
    file: 'redes_de_datos_unidad_3_editado.json',
    summary: 'Direccionamiento IPv4 y protocolos de ruteo',
    parcial: 1
  },
  'p2-unidad3': {
    id: 'p2-unidad3',
    title: 'Enrutamiento y MPLS',
    file: 'redes_de_datos_unidad_3_p2.json',
    summary: 'Rutas, protocolos y etiquetas MPLS',
    parcial: 2,
    requiredOptionCount: 4
  },
  'p2-unidad4': {
    id: 'p2-unidad4',
    title: 'Direccionamiento IP y DHCP',
    file: 'redes_de_datos_unidad_4_p2.json',
    summary: 'IPv4, IPv6, ARP y configuración dinámica',
    parcial: 2,
    requiredOptionCount: 4
  },
  'p3-aplicacion': {
    id: 'p3-aplicacion',
    title: 'Capa de Aplicación',
    file: 'redes_de_datos_capa_aplicacion_editado.json',
    summary: 'DNS, FTP, HTTP y SNMP',
    parcial: 3
  },
  'p3-integradoras': {
    id: 'p3-integradoras',
    title: 'Repaso integrador de redes',
    file: 'redes_de_datos_integradoras_editado.json',
    summary: 'Preguntas que combinan varias unidades',
    parcial: 3
  },
  'p3-nat-pat': {
    id: 'p3-nat-pat',
    title: 'NAT / PAT',
    file: 'redes_de_datos_nat___pat_editado.json',
    summary: 'Traducción de direcciones',
    parcial: 3
  },
  'p3-pregunteros': {
    id: 'p3-pregunteros',
    title: 'Banco de preguntas de repaso',
    file: 'redes_de_datos_pregunteros_editado.json',
    summary: 'Repaso general de los contenidos',
    parcial: 3
  },
  'p3-seguridad': {
    id: 'p3-seguridad',
    title: 'Seguridad',
    file: 'redes_de_datos_seguridad_editado.json',
    summary: 'Firewall, VPN e IPsec',
    parcial: 3
  },
  'p3-tcp': {
    id: 'p3-tcp',
    title: 'TCP',
    file: 'redes_de_datos_tcp_editado.json',
    summary: 'Transporte confiable',
    parcial: 3
  },
  'p3-voz-ip': {
    id: 'p3-voz-ip',
    title: 'Voz sobre IP',
    file: 'redes_de_datos_voz___ip_editado.json',
    summary: 'VoIP, SIP y RTP',
    parcial: 3
  }
});

if (typeof window !== 'undefined') window.QUIZ_TOPICS = QUIZ_TOPICS;
if (typeof module !== 'undefined' && module.exports) module.exports = QUIZ_TOPICS;
