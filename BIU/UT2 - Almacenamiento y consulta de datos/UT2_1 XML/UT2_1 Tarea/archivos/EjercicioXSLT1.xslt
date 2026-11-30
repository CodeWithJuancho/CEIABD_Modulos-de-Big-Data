<?xml version="1.0" encoding="UTF-8"?>
<!-- 1 Año del decreto del título
     Creen una plantilla XSLT que permita visualizar el año del decreto del título de cada ciclo formativo. -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:template match="/">
    <html>
      <h1>Año del decreto de los título</h1>
      <dl>
        <xsl:apply-templates />
      </dl>
    </html>  
  </xsl:template>
  <xsl:template match="ciclo|curso_especializacion">
    <dt><xsl:value-of select="nombre"/></dt>
    <dd><xsl:value-of select="decretoTitulo/@año"/></dd>
  </xsl:template>
</xsl:stylesheet>