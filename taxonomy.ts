export interface TaxonomyProduct {
  name: string;
  price?: number;
  isPromo?: boolean;
  isNew?: boolean;
  isBundle?: boolean;
  availability?: 'in_stock' | 'out_of_stock' | 'preorder';
  engineType?: '2T' | '4T';
  tech?: 'TPI' | 'TBI' | 'carb';
}

export interface TaxonomyCategory {
  name: string;
  products: TaxonomyProduct[];
}

export interface TaxonomyFilter {
  name: string;
  categories?: TaxonomyCategory[];
  products?: TaxonomyProduct[];
}

export interface TaxonomyBrand {
  name: string;
  filters?: TaxonomyFilter[];
  categories?: TaxonomyCategory[];
  products?: TaxonomyProduct[];
}

export const TAXONOMY: Record<string, TaxonomyBrand> = {
  'KTM': {
    name: 'KTM',
    filters: [
      { name: '2007-2003', categories: [] },
      { name: '2011-2008', categories: [] },
      { name: '2016-2012', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 skid plate', isPromo: true }] },
        { name: 'fan sets', products: [{ name: 'Fan Kit', isNew: true }] },
        { name: 'other', products: [{ name: '2T 250/300 EXC' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards', isBundle: true }, { name: 'Radiator guards + fan', isBundle: true, isPromo: true }] }
      ]},
      { name: '2019-2017', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 KTM HUSQVARNA skid plate' }] },
        { name: 'diffuser guards', products: [{ name: 'Diffuser and engine guard EXC TE 250/300 2T TPI/carb' }, { name: 'DIFFUSER GUARD 250/300 EXC TE 2T 2017/2018/2019 TPI/carb' }] },
        { name: 'other', products: [{ name: '2T carburetor (no TPI!!)' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards z i bez wentylatora' }] }
      ]},
      { name: '2023-2020 TPI', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 skid plate' }] },
        { name: 'diffuser guards', products: [{ name: '250/300 EXC TE 2T TPI Diffuser guard' }] },
        { name: 'other', products: [{ name: '150 EXC TE 2T TPI' }, { name: '250/300 2T' }, { name: '2T 250/300 PG05 X' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards + fan' }, { name: 'Radiator guards compatible with OEM SPAL fan' }] },
        { name: 'brake disc guards', products: [{ name: 'front brake disc guard' }] }
      ]},
      { name: '2026-2024 TBI', categories: [
        { name: 'skid plates', products: [{ name: '2T skid plate EXC TE' }] },
        { name: 'diffuser guards', products: [{ name: 'Engine and diffuser guard for TBI' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards' }] },
        { name: 'other', products: [{ name: 'EXC TE EC 2T 250/300' }, { name: 'TPS SENSOR GUARD' }] }
      ]}
    ]
  },
  'Husqvarna': {
    name: 'Husqvarna',
    filters: [
      { name: '2013-2012', categories: [] },
      { name: '2016-2014', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 skid plate' }, { name: '4T 250/350 skid plate FE' }] },
        { name: 'other', products: [{ name: 'Husqvarna 2T 250/300' }] },
        { name: 'fan sets', products: [{ name: 'Fan Kit' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards + fan' }, { name: 'TE Radiator guards' }] }
      ]},
      { name: '2019-2017', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 KTM HUSQVARNA skid plate' }] },
        { name: 'diffuser guards', products: [{ name: 'Diffuser and engine guard EXC TE 250/300 2T TPI/carb' }, { name: 'DIFFUSER GUARD 250/300 EXC TE 2T 2017/2018/2019 TPI/carb' }] },
        { name: 'other', products: [{ name: '2T carburetor (no TPI!!)' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards z i bez wentylatora' }] }
      ]},
      { name: '2023-2020 TPI', categories: [
        { name: 'other', products: [{ name: '2T 250/300 Engine linkage guard HUSQVARNA TE' }, { name: '4T 250/350 Engine linkage guard HUSQVARNA Gasgas' }] },
        { name: 'skid plates', products: [{ name: '2T 250/300 skid plate KTM HUSQVARNA EXC TE' }, { name: '4T 250/350 KTM HUSQVARNA skid plate EXC FE' }] }
      ]},
      { name: '2026-2024 TBI', categories: [
        { name: 'other', products: [{ name: 'wspólny zestaw 2026-2024 TBI 2T 4T EXC TE FE KTM Husqvarna Gasgas' }] }
      ]}
    ]
  },
  'Gas Gas': {
    name: 'Gas Gas',
    filters: [
      { name: '2020-2018', categories: [
        { name: 'diffuser guards', products: [{ name: 'diffuser guard Gasgas EC 300 2T' }] },
        { name: 'radiator guards', products: [{ name: 'Gasgas EC 250/300 2T Radiator guards' }] },
        { name: 'brake disc guards', products: [{ name: 'Gas Gas EC 250/300 Rear brake disc guard' }] }
      ]},
      { name: '2023-2021', categories: [
        { name: 'skid plates', products: [{ name: '2T 250/300 skid plate Gasgas EC' }, { name: '4T 250/350 Gasgas skid plate' }] },
        { name: 'other', products: [{ name: '4T 250/350 Engine linkage guard Gasgas' }] }
      ]},
      { name: '2026-2024 TBI', categories: [
        { name: 'diffuser guards', products: [{ name: '2026-2024 HUSQVARNA Gas Gas 2T Engine diffuser linkage guard TBI' }, { name: '2026-2024 KTM HUSQVARNA Gas Gas 250/300 2T Engine and diffuser guard for TBI' }] },
        { name: 'other', products: [{ name: '2026-2024 2T 250/300 Engine linkage guard HUSQVARNA Gas Gas' }] },
        { name: 'radiator guards', products: [{ name: 'KTM HUSQVARNA Gas Gas TBI 2026-2024 Radiator guards' }] }
      ]}
    ]
  },
  'Beta': {
    name: 'Beta',
    filters: [
      { name: '2014-2013', categories: [
        { name: 'radiator guards', products: [{ name: '2019-2013 BETA RR 250 300 2T Radiator guards' }, { name: '2019-2013 BETA RR 2T 250 300 Radiator guards + fan' }] },
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2017-2015', categories: [
        { name: 'radiator guards', products: [{ name: '2019-2013 BETA RR 250 300 2T Radiator guards' }, { name: '2019-2013 BETA RR 2T 250 300 Radiator guards + fan' }] },
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'other', products: [{ name: '2026-2015 Beta Xtrainer 250 300 2T' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2019-2018', categories: [
        { name: 'radiator guards', products: [{ name: '2019-2013 BETA RR 250 300 2T Radiator guards' }, { name: '2019-2013 BETA RR 2T 250 300 Radiator guards + fan' }] },
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'other', products: [{ name: '2026-2015 Beta Xtrainer 250 300 2T' }, { name: '2026-2018 BETA RR 2T 250 300' }, { name: '2026-2019 BETA RR 2T 200' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2021-2020', categories: [
        { name: 'radiator guards', products: [{ name: '2023-2020 BETA RR Radiator guards' }] },
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'other', products: [{ name: '2026-2015 Beta Xtrainer 250 300 2T' }, { name: '2026-2018 BETA RR 2T 250 300' }, { name: '2026-2019 BETA RR 2T 200' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2023-2022', categories: [
        { name: 'radiator guards', products: [{ name: '2023-2020 BETA RR Radiator guards' }] },
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'other', products: [{ name: '2026-2015 Beta Xtrainer 250 300 2T' }, { name: '2026-2018 BETA RR 2T 250 300' }, { name: '2026-2019 BETA RR 2T 200' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2026-2024 2T', categories: [
        { name: 'skid plates', products: [{ name: '2026-2013 Engine linkage guard Beta RR 250 300 2T HDPE 6mm' }] },
        { name: 'other', products: [{ name: '2026-2015 Beta Xtrainer 250 300 2T' }, { name: '2026-2018 BETA RR 2T 250 300' }, { name: '2026-2019 BETA RR 2T 200' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2026-2024 4T', categories: [
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]}
    ]
  },
  'Sherco': {
    name: 'Sherco',
    filters: [
      { name: '2018-2014', categories: [
        { name: 'radiator guards', products: [{ name: 'Sherco Radiator guards 250 300 2T' }, { name: 'Radiator guards 2T 2024-2019 / 4T 2024-2014 Sherco' }] },
        { name: 'brake disc guards', products: [{ name: 'rear brake disc guard SHERCO' }] },
        { name: 'fan sets', products: [{ name: 'Sherco 2024-2014 2T 4T fan kit' }] }
      ]},
      { name: '2019', categories: [
        { name: 'brake disc guards', products: [{ name: 'rear brake disc guard SHERCO' }] },
        { name: 'radiator guards', products: [{ name: 'Radiator guards 2T 2024-2019 / 4T 2024-2014 Sherco' }] },
        { name: 'fan sets', products: [{ name: 'Sherco 2024-2014 2T 4T fan kit' }] },
        { name: 'other', products: [{ name: '250/300 Sherco 2T 2024-2019 SE Factory Racing' }] }
      ]},
      { name: '2024-2020', categories: [
        { name: 'radiator guards', products: [{ name: '2T 4T Sherco Radiator guard + fan' }, { name: '2T 4T Sherco Radiator guards' }, { name: 'Radiator guards 2T 2024-2019 / 4T 2024-2014 Sherco' }] },
        { name: 'fan sets', products: [{ name: 'Sherco 2024-2014 2T 4T fan kit' }] },
        { name: 'brake disc guards', products: [{ name: 'SHERCO rear brake disc guard' }] },
        { name: 'other', products: [{ name: '250/300 Sherco 2T 2024-2019 SE Factory Racing' }] }
      ]},
      { name: '2025', categories: [
        { name: 'brake disc guards', products: [{ name: 'SHERCO rear brake disc guard' }] }
      ]}
    ]
  },
  'Rieju': {
    name: 'Rieju',
    filters: [
      { name: '2025-2021', categories: [
        { name: 'diffuser guards', products: [{ name: 'diffuser guard Rieju MR 300' }] },
        { name: 'radiator guards', products: [{ name: 'Rieju MR2 300 Radiator guards' }] },
        { name: 'brake disc guards', products: [{ name: 'Rieju RMR2 300 2T Rear brake disc guard' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]},
      { name: '2026-2025', categories: [
        { name: 'diffuser guards', products: [{ name: 'diffuser guard Rieju MR PRO 300i 2026 MY' }] },
        { name: 'skid plates', products: [{ name: 'ENGINE LINKAGE GUARD Rieju MR PRO 300i 2026 MY HDPE 6MM' }] },
        { name: 'radiator guards', products: [{ name: 'Rieju RIEJU MR PRO 300I Radiator guards 2026 MY' }] },
        { name: 'fan sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
      ]}
    ]
  },
  'Yamaha': {
    name: 'Yamaha',
    filters: [
      { name: '2018-2015', categories: [
        { name: 'fan sets', products: [{ name: '2018-2015 Yamaha FAN SET' }, { name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] },
        { name: 'radiator guards', products: [{ name: '2018-2015 YAMAHA Radiator guards 250 4T YZ FX WR' }] }
      ]}
    ]
  },
  'Husaberg': {
    name: 'Husaberg',
    filters: [
      { name: '2014-2009', categories: [
        { name: 'fan sets', products: [{ name: '2014-2009 HUSABERG Fan Set' }, { name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] },
        { name: 'radiator guards', products: [{ name: '2014-2009 Husaberg Radiator guards' }, { name: '2014-2009 Husaberg Radiator guards + fan' }] },
        { name: 'brake disc guards', products: [{ name: 'rear brake disc guard HUSABERG' }] }
      ]}
    ]
  },
  'BMW': {
    name: 'BMW',
    products: [{ name: '2024-2026 Engine guard BMW F 800 GS' }]
  },
  'Honda': {
    name: 'Honda',
    categories: [
      { name: 'Fan Sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
    ]
  },
  'Kawasaki': {
    name: 'Kawasaki',
    categories: [
      { name: 'Fan Sets', products: [{ name: 'ALL ENDURO CROSS uniwersal Fan Kit' }] }
    ]
  }
};
