// USD per million tokens. Preserve fractional cents until display.
export function monthlyCost(requests:number, input:number, output:number, inputRate:number, outputRate:number) {
  if (![requests,input,output].every(n => Number.isSafeInteger(n) && n >= 0)
    || ![inputRate,outputRate].every(n => Number.isFinite(n) && n >= 0))
    throw new RangeError('Invalid usage or price')
  return requests * (input * inputRate + output * outputRate) / 1e6
}
