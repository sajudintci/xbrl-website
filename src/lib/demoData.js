const DEMO_CSV = `Element,Value,Context,Unit,Decimals
KasDanSetaraKas,15000000000,current_period,IDR,-3
PiutangUsaha,4500000000,current_period,IDR,-3
Persediaan,8000000000,current_period,IDR,-3
AsetTetap,25000000000,current_period,IDR,-3
LiabilitasJangkaPendek,6000000000,current_period,IDR,-3
Ekuitas,46500000000,current_period,IDR,-3
PendapatanUsaha,12000000000,current_period,IDR,-3
LabaBersih,2300000000,current_period,IDR,-3`;

const DEFAULT_CONFIG = {
  entityId: 'IDX-99887766',
  scheme: 'http://www.idx.co.id/id',
  prefix: 'idx-cor',
  periodDate: '2026-12-31',
  taxonomyUri: 'http://www.idx.co.id/idx/2026-12-31',
};

module.exports = { DEMO_CSV, DEFAULT_CONFIG };
