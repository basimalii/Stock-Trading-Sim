import assert from 'assert'
import supertest from 'supertest'
import { dbClean, dbCount, dbClose } from "./apiHack.mjs"

var request = supertest("http://localhost:3000")

after(async () => {  
    await dbClose()
})

// describe('POST /section', function() {
//     var tests = [{ args: ["MATH","1000","005"], expected: 200},
//                  { args: ["COMP","2008","001"], expected: 404},
//                  { args: ["PHYS","2055","001"], expected: 500},
//                 ];

//     tests.forEach(function(test){
//         let reqstring=`/section?subject=${test.args[0]}&number=${test.args[1]}&section=${test.args[2]}`;
//         it(`GET ${reqstring}`, async function() {
            
//             let response = await request.get(reqstring)
//             assert(test.expected < response.status + 5 )
//             if( response.status == 200 )
//                 assert.equal(test.args[0], response.body.subject) 
//         });
//     });
// })

describe('POST /updateAllStocks', function() {
    var tests = [{ name: 'attempt1', args: ["2024-03-20"], expected: 200}];

    tests.forEach(function(test){
        it(`POST /updateAllStocks ${test.name}`, async function() {
            
            let response = await request.post('/updateAllStocks')
                                        .send({ date: test.args[0] })
                                        .set('Content-Type', 'application/json');   

            assert.equal(test.expected, response.status)
        });
    });
})