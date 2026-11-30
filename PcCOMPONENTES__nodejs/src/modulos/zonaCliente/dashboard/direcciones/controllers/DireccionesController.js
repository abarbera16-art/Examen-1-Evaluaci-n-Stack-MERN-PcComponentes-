const ResponseApi = require('../../../../_shared_/models/ResponseAPI.js');

module.exports = class DireccionesController{
    constructor(dbService){
        this.dbService=dbService;
    }

    actualizarDirecciones(){
        return async(req,res) =>{
            const { direcciones } = req.body;
       
    

    if (!Array.isArray(direcciones)) {
                return res.status(400).json(
                    new ResponseApi(1, 'direcciones debe ser una lista', null).toPrimitives()
                );
            }
            
        try{
            const resultado = await this.dbService.updateOne(
                'clientes',
                {_id: req.params.clienteId },
                {$set: {direcciones}}
            );

        


            if (resultado.matchedCount === 0) {
            return res.status(404).json(
                new ResponseApi(1,'Cliente no encontrado', null).toPrimitives()
            );
            
        }
        
            res.status(200).json(
                new ResponseApi(0, 'Direcciones actualizadas', { direcciones }).toPrimitives()
            );


        } 
              
      catch (error){
            res.status(500).json(
            new ResponseApi(1,`error al actualizar lña direccion ${error.message}`, null).toPrimitives()
        )
        }
  
    
}
}
}
