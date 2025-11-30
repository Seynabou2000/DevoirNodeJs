const express = require('express');
app = express();
app.use(express.json());
const mysql = require('mysql');

const conn = mysql.createConnection({
    host : 'localhost',
    user :'root',
    password :"",
    });

    
            //ICI ON ETABLIE LA CONNEXION VERS LA BASE DE DONNE
    conn.connect(function(err){
        if(err) throw err;
        console.log("Connecte a la base de donne mysql");
         });

         //ICI ON CREE LA BASE DE DONNE 
   
    conn.query('CREATE DATABASE IF NOT EXISTS magasin_db',function(err,result){
        if(err) throw err;
        console.log("Base de donnees cree");
    });


    //ON SE POSITIONNE DANS LA BASE POUR FAIRE NOTRE REQUETE DE CREATION D'UNE OU PLUSIEURS TABLES
        conn.query('USE  magasin_db',function(err,result){
            if(err) throw err;
            console.log("base de donnees selectionnees");
              });
            //CREATION DE LA TABLE PRODUIT
           const rec = `
             CREATE TABLE IF NOT EXISTS Produits(
            id int primary key auto_increment,
            nom varchar(100) not null,
            prix float not null,
            quantite int not null,
            categorie varchar(50) not null,
            date_a_jour TIMESTAMP DEFAULT CURRENT_TIMESTAMP
           )
            `;

            conn.query(rec,function(err,result){
                if(err) throw err;
                console.log("Table produit creer avec succees");
                });

                // ICI ON NOUS DEMANDE D'INSERER DES DONNEES AU NIVEAU DE NOTRE TABLE
                app.post('/ajouter',function(req,res){
                    const {nom,prix,quantite,categorie} = req.body;
                    const sql = 'insert into produits (nom,prix,quantite,categorie) values( ?, ?, ?, ?)';
                    conn.query(sql,[nom,prix,quantite,categorie],function(err,result){
                        if(err){
                            console.log("Insertion echoue",err);
                            return res.status(500).json({erreur :err.message

                            });
                        }
                        console.log("Donnee inserer avec succees,ID",result.insertId);
                        return res.status(201).json({
                            message :"Produit inserer avec succee",
                            id :result.insertId,
                            produit : {
                                id :result.insertId,
                                nom :nom,
                                prix :prix,
                                quantite : quantite,
                                categorie :categorie
                            }


                        });
                    });
                });



                // ICI ON ESSAIE D'AFFICHER TOUS LES PRODUITS QUI SE TROUVENT AU NIVEAU  DE LA TABLE PRODUITS

                app.get('/produit',function(req,res){
                    const rows = 'SELECT * from produits';
                    conn.query(rows,function(err,result){
                        if(err){
                            console.erreur("Donnees non trouve",err);
                            return res.status(500).json({
                                erreur :err.message,
                            });
                        }
                        console.log("Listes de sproduits ");
                        return res.status(200).json(result);
                    });
                });
                // ICI ON FAIT UNE RECHERCHE SELON SON ID

                app.get('/produit/:id',function(req,res){
                    id = req.params.id;
                    const {nom,prix,quantite,categorie} =req.query;
                    const sql = 'select * from produits where id =?';
                    conn.query(sql,[id],function(err,result){
                        if(err){
                            console.error("l'{id} que vous avier donnsez n'existe pas dans la table",err);
                            return res.status(500).json({ereur:err.message});
                        }
                        if(result.length === 0){
                            return res.status(404).json({message:`L\'id ${id} que tu viens de donnees ne se trouves pas dans le tableau`});
                        }
                            return res.status(201).json(result);

                    })
                });
                // ICI ON NOUS DE MANDE DE FAIRE UNE RECHERCHE SELON LA VALEUR QU\'ON VEUT RECHERCHER

                app.get('/produits/recherche',function(req,res){
                    const sql = 'SELECT * FROM produits';
                    conn.query(sql,function(err,result){
                        if(err){
                            return res.status(500).json({
                                error: err.message
                            })
                        }

                        if(req.query.categorie){
                            result = result.filter(r=>r.categorie == req.query.categorie);
                        }

                        if(req.query.prix_min){
                             result = result.filter(r=>r.prix >= parseFloat( req.query.prix_min));
                        }

                        if(req.query.prix_max){
                             result = result.filter(r=>r.prix <=parseFloat( req.query.prix_max));
                        }

                        if(req.query.en_stock === 'true'){
                             result = result.filter(r=>r.en_stock === req.query.en_stock);
                              result = result.filter(r => r.quantite > 0);
                        }
                        return res.status(201).json({
                            message:`${result.length} resultats trouve`,
                             total: result.length,
                            resultats:result,
                        });
                    
                    });

                });



                // ICI ON NOUS DEMANDE DE SUPPRIMER PAR ID SI LA QUANTITE EST EGALE A ZERO ET LA CONDITION EST MIS DEDANS
                app.delete('/produits/:id',function(req,res){
                    const id = req.params.id;
                    const scc = 'SELECT * FROM produits whwre id = ?';
                    conn.query(scc,[id],function(err,result){
                        if(err){
                            return res.status(500).json({erreur :err.message});
                        }
                        if(result.length === 0){
                            return res.status(404).json({
                                error :'Produits non trouve'

                            });
                        }
                    
                        if(result.quantite <0){
                            return res.status(404).json({
                                error :"Iposssible de supptimer la quantite doit egale a zero",
                                nouvelQ : result.quantite,
                            })
                        }
                        const sql = 'DELETE FROM produits where id = ?';
                        conn.query(sql,[id],function(err,result){
                            if(err){
                                return res.status(404).json({error : err.mesage});
                            }
                            return res.status(201).json({
                                message :'Produit suprime avec succes',
                                produit_sup : result,
                            });
                        });
                    });

                });


                app.put('/produit/:id',function(req,res){
                      const id = req.params.id;
                    const { nom, prix, quantite, categorie } = req.body;
                      const sql = ` UPDATE produits  SET nom = ?, prix = ?, quantite = ?, categorie = ? WHERE id = ?`;
                    conn.query(sql, [nom, prix, quantite, categorie, id], function(err, result) {
                 if (err) {
                   console.error("Erreur server :", err);
                   return res.status(500).json({
                     erreur: err.message 
                    });
                }
                if (result.affectedRows === 0) {
                      return res.status(404).json({ 
                        message: "Aucun produit trouvé avec cet ID."
                     });
                     }

                 return res.status(200).json({ 
                    message: "Produit modifié avec succès !" 
                });
             });
                })


            app.listen(3000,function(req,res){
                console.log("Le server est demarer sur le port 3000");
            })


  
